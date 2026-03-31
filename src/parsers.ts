import DOMPurify from "dompurify";
import { marked } from "marked";
import {
  escapeHtml,
  extractLikelyTextFromBinary,
  formatBytes,
  getFileExtension,
  inferFileKind,
  inferStructuredTextFormat,
  type FileKind,
  type StructuredTextFormat,
} from "./lib/utils";
import { ParserRegistry, type ParserContext } from "./lib/parser-registry";

const MAX_TEXT_CHARS = 500_000;
const MAX_TABLE_ROWS = 200;
const MAX_TABLE_COLS = 24;

export type ParsedOutput = {
  mode: "html" | "image" | "embed";
  html?: string;
  imageUrl?: string;
  embedUrl?: string;
  embedMimeType?: string;
  objectUrls?: string[];
  notes: string[];
  kind: FileKind;
};

function withShell(content: string, classNames = ""): string {
  const extraClass = classNames.trim();
  return `<article class="reader-prose${extraClass ? ` ${extraClass}` : ""}">${content}</article>`;
}

function trimText(raw: string): { value: string; truncated: boolean } {
  if (raw.length <= MAX_TEXT_CHARS) {
    return { value: raw, truncated: false };
  }

  return {
    value: `${raw.slice(0, MAX_TEXT_CHARS)}\n\n[Content truncated to protect memory.]`,
    truncated: true,
  };
}

function summarizeRecord(value: Record<string, unknown>): string {
  const rows = Object.entries(value)
    .slice(0, 120)
    .map(([key, v]) => {
      const preview =
        v === null
          ? "null"
          : Array.isArray(v)
            ? `Array(${v.length})`
            : typeof v === "object"
              ? "Object"
              : String(v);

      return `<tr><td>${escapeHtml(key)}</td><td>${escapeHtml(preview)}</td></tr>`;
    })
    .join("");

  return `
    <section class="structured-summary">
      <h3>Top-Level Keys</h3>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Key</th><th>Preview</th></tr></thead>
          <tbody>${rows || "<tr><td>(none)</td><td>-</td></tr>"}</tbody>
        </table>
      </div>
    </section>
  `;
}

function parseIniLike(raw: string): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  let section: string | null = null;

  for (const originalLine of raw.split(/\r?\n/)) {
    const line = originalLine.trim();
    if (!line || line.startsWith("#") || line.startsWith(";")) {
      continue;
    }

    const sectionMatch = line.match(/^\[(.+)]$/);
    if (sectionMatch) {
      section = sectionMatch[1].trim();
      if (!result[section] || typeof result[section] !== "object") {
        result[section] = {};
      }
      continue;
    }

    const separator = line.includes("=") ? "=" : line.includes(":") ? ":" : "";
    if (!separator) {
      continue;
    }

    const parts = line.split(separator);
    const rawKey = parts.shift()?.trim();
    const rawValue = parts.join(separator).trim();
    if (!rawKey) {
      continue;
    }

    if (section) {
      const sectionObj = result[section] as Record<string, unknown>;
      sectionObj[rawKey] = rawValue;
    } else {
      result[rawKey] = rawValue;
    }
  }

  return result;
}

export async function parseStructuredFixture(raw: string, format: StructuredTextFormat): Promise<unknown> {
  switch (format) {
    case "json":
      return JSON.parse(raw);
    case "toml": {
      const toml = await import("smol-toml");
      return toml.parse(raw);
    }
    case "yaml": {
      const yaml = await import("yaml");
      return yaml.parse(raw);
    }
    case "ini":
    case "properties":
      return parseIniLike(raw);
    default:
      return raw;
  }
}

async function parseStructuredText(file: File, format: StructuredTextFormat): Promise<ParsedOutput> {
  const text = await file.text();
  const { value, truncated } = trimText(text);

  let parsed: unknown;
  try {
    parsed = await parseStructuredFixture(value, format);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown parse error";
    return {
      mode: "html",
      html: withShell(`<h3>${escapeHtml(format.toUpperCase())} parse failed</h3><p>${escapeHtml(message)}</p><pre>${escapeHtml(value)}</pre>`),
      notes: [`${format.toUpperCase()} fallback: raw text`, truncated ? "Content truncated" : ""].filter(Boolean),
      kind: "text",
    };
  }

  const pretty = typeof parsed === "string" ? parsed : JSON.stringify(parsed, null, 2);
  const summaryHtml = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? summarizeRecord(parsed as Record<string, unknown>) : "";

  return {
    mode: "html",
    html: withShell(`
      <section class="structured-meta">
        <h3>${escapeHtml(format.toUpperCase())} Structured View</h3>
        ${summaryHtml}
      </section>
      <section>
        <h3>Normalized JSON</h3>
        <pre class="code-view">${escapeHtml(pretty ?? "")}</pre>
      </section>
    `),
    notes: [`Structured parser: ${format.toUpperCase()}`, truncated ? "Content truncated" : ""].filter(Boolean),
    kind: "text",
  };
}

function normalizeZipPath(path: string): string {
  const normalized = path.replace(/\\/g, "/").trim();
  const segments: string[] = [];

  for (const segment of normalized.split("/")) {
    if (!segment || segment === ".") {
      continue;
    }
    if (segment === "..") {
      segments.pop();
      continue;
    }
    segments.push(segment);
  }

  return segments.join("/");
}

function resolveZipPath(basePath: string, relativePath: string): string {
  const normalizedRelative = relativePath.trim();
  if (!normalizedRelative) {
    return normalizeZipPath(basePath);
  }

  if (/^[a-z]+:/i.test(normalizedRelative)) {
    return normalizedRelative;
  }

  if (normalizedRelative.startsWith("/")) {
    return normalizeZipPath(normalizedRelative.slice(1));
  }

  const boundary = basePath.lastIndexOf("/");
  const baseDir = boundary >= 0 ? basePath.slice(0, boundary + 1) : "";
  return normalizeZipPath(`${baseDir}${normalizedRelative}`);
}

function getXmlAttr(node: string, attrName: string): string | null {
  const regex = new RegExp(`${attrName}\\s*=\\s*["']([^"']+)["']`, "i");
  const match = node.match(regex);
  return match?.[1] ?? null;
}

function extractHtmlBody(raw: string): string {
  const bodyMatch = raw.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  return bodyMatch?.[1] ?? raw;
}

async function createEmbedUrl(file: File, mimeType: string): Promise<string> {
  const createObjectUrl = (URL as { createObjectURL?: (value: Blob) => string }).createObjectURL;
  if (typeof createObjectUrl === "function") {
    return createObjectUrl(file);
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const bufferCtor = (globalThis as { Buffer?: typeof Buffer }).Buffer;
  if (bufferCtor) {
    return `data:${mimeType};base64,${bufferCtor.from(bytes).toString("base64")}`;
  }

  let binary = "";
  const chunkSize = 0x8000;
  for (let index = 0; index < bytes.length; index += chunkSize) {
    const chunk = bytes.subarray(index, index + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  const toBase64 = (globalThis as { btoa?: (raw: string) => string }).btoa;
  if (typeof toBase64 !== "function") {
    throw new Error("Unable to encode embedded payload in this runtime");
  }
  return `data:${mimeType};base64,${toBase64(binary)}`;
}

type BinaryUrlResult = {
  url: string;
  revocable: boolean;
};

function bytesToBase64(bytes: Uint8Array): string {
  const bufferCtor = (globalThis as { Buffer?: typeof Buffer }).Buffer;
  if (bufferCtor) {
    return bufferCtor.from(bytes).toString("base64");
  }

  let binary = "";
  const chunkSize = 0x8000;
  for (let index = 0; index < bytes.length; index += chunkSize) {
    const chunk = bytes.subarray(index, index + chunkSize);
    binary += String.fromCharCode(...chunk);
  }

  const toBase64 = (globalThis as { btoa?: (raw: string) => string }).btoa;
  if (typeof toBase64 !== "function") {
    throw new Error("Unable to encode image payload in this runtime");
  }

  return toBase64(binary);
}

function extensionToImageMime(path: string): string {
  const extension = getFileExtension(path);
  switch (extension) {
    case "png":
      return "image/png";
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    case "webp":
      return "image/webp";
    case "gif":
      return "image/gif";
    case "bmp":
      return "image/bmp";
    case "avif":
      return "image/avif";
    case "svg":
      return "image/svg+xml";
    default:
      return "application/octet-stream";
  }
}

function createBinaryUrl(bytes: Uint8Array, mimeType: string): BinaryUrlResult {
  const normalizedBytes = new Uint8Array(bytes.length);
  normalizedBytes.set(bytes);
  if (typeof Blob !== "undefined") {
    const createObjectUrl = (URL as { createObjectURL?: (value: Blob) => string }).createObjectURL;
    if (typeof createObjectUrl === "function") {
      return {
        url: createObjectUrl(new Blob([normalizedBytes], { type: mimeType })),
        revocable: true,
      };
    }
  }

  return {
    url: `data:${mimeType};base64,${bytesToBase64(normalizedBytes)}`,
    revocable: false,
  };
}

async function parsePdf(file: File): Promise<ParsedOutput> {
  const mimeType = file.type || "application/pdf";
  const embedUrl = await createEmbedUrl(file, mimeType);
  return {
    mode: "embed",
    embedUrl,
    embedMimeType: mimeType,
    notes: ["Ebook mode: direct PDF display", `File size: ${formatBytes(file.size)}`],
    kind: "pdf",
  };
}

async function parseEpub(file: File): Promise<ParsedOutput> {
  const jszip = await import("jszip");
  const buffer = await file.arrayBuffer();
  const zip = await (jszip as any).loadAsync(buffer);
  const normalizedFiles = new Map<string, any>();

  for (const [entryName, entry] of Object.entries(zip.files as Record<string, any>)) {
    normalizedFiles.set(normalizeZipPath(entryName), entry);
  }

  let opfPath = "OEBPS/content.opf";
  const containerEntry = normalizedFiles.get("META-INF/container.xml");
  if (containerEntry) {
    const containerXml = await containerEntry.async("string");
    const rootfileMatch = containerXml.match(/<rootfile[^>]*full-path=["']([^"']+)["'][^>]*>/i);
    if (rootfileMatch?.[1]) {
      opfPath = normalizeZipPath(rootfileMatch[1]);
    }
  }

  const opfEntry = normalizedFiles.get(normalizeZipPath(opfPath));
  if (!opfEntry) {
    throw new Error("EPUB package metadata (OPF) not found");
  }

  const opfRaw = await opfEntry.async("string");
  const manifest = new Map<string, { href: string; mediaType: string }>();
  const itemRegex = /<item\b[^>]*>/gi;
  let itemMatch: RegExpExecArray | null = itemRegex.exec(opfRaw);
  while (itemMatch) {
    const node = itemMatch[0];
    const id = getXmlAttr(node, "id");
    const href = getXmlAttr(node, "href");
    const mediaType = getXmlAttr(node, "media-type") ?? "";
    if (id && href) {
      manifest.set(id, { href, mediaType });
    }
    itemMatch = itemRegex.exec(opfRaw);
  }

  const chapterPaths: string[] = [];
  const itemRefRegex = /<itemref\b[^>]*idref=["']([^"']+)["'][^>]*>/gi;
  let itemRefMatch: RegExpExecArray | null = itemRefRegex.exec(opfRaw);
  while (itemRefMatch) {
    const idRef = itemRefMatch[1];
    const manifestEntry = manifest.get(idRef);
    if (manifestEntry) {
      const path = resolveZipPath(opfPath, manifestEntry.href);
      if (path && !/^[a-z]+:/i.test(path)) {
        chapterPaths.push(path);
      }
    }
    itemRefMatch = itemRefRegex.exec(opfRaw);
  }

  if (!chapterPaths.length) {
    const fallbackChapterPaths = [...normalizedFiles.keys()]
      .filter((key) => /\.(xhtml|html|htm)$/i.test(key))
      .sort((a, b) => a.localeCompare(b));
    chapterPaths.push(...fallbackChapterPaths);
  }

  const chapterSections: string[] = [];
  let chapterCount = 0;
  for (const path of chapterPaths) {
    const entry = normalizedFiles.get(normalizeZipPath(path));
    if (!entry || entry.dir) {
      continue;
    }

    const chapterRaw = await entry.async("string");
    const body = extractHtmlBody(chapterRaw);
    const cleanBody = DOMPurify.sanitize(body);
    chapterCount += 1;
    chapterSections.push(`
      <section class="ebook-chapter">
        <h3>Chapter ${chapterCount}</h3>
        <div>${cleanBody}</div>
      </section>
    `);
  }

  if (!chapterSections.length) {
    throw new Error("No readable chapter content found in EPUB");
  }

  return {
    mode: "html",
    html: withShell(`<div class="ebook-flow">${chapterSections.join("")}</div>`, "reader-prose-ebook"),
    notes: ["Ebook mode: EPUB", `Chapters parsed: ${chapterCount}`],
    kind: "ebook",
  };
}

function stripXmlTags(raw: string): string {
  return raw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

async function parseFb2(file: File): Promise<ParsedOutput> {
  const raw = await file.text();
  const titleMatch = raw.match(/<book-title[^>]*>([\s\S]*?)<\/book-title>/i);
  const title = titleMatch?.[1] ? stripXmlTags(decodeXmlEntities(titleMatch[1])) : "FB2 Book";

  const paragraphs: string[] = [];
  const paragraphRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
  let paragraphMatch: RegExpExecArray | null = paragraphRegex.exec(raw);
  while (paragraphMatch && paragraphs.length < 1200) {
    const cleaned = stripXmlTags(decodeXmlEntities(paragraphMatch[1] ?? ""));
    if (cleaned) {
      paragraphs.push(cleaned);
    }
    paragraphMatch = paragraphRegex.exec(raw);
  }

  if (!paragraphs.length) {
    return parseEbookFallback(file, "FB2");
  }

  const paragraphHtml = paragraphs
    .map((text) => `<p>${escapeHtml(text)}</p>`)
    .join("");

  return {
    mode: "html",
    html: withShell(
      `<div class="ebook-flow"><section class="ebook-chapter"><h3>${escapeHtml(title)}</h3>${paragraphHtml}</section></div>`,
      "reader-prose-ebook",
    ),
    notes: ["Ebook mode: FB2", `Paragraphs parsed: ${paragraphs.length}`],
    kind: "ebook",
  };
}

async function parseEbookEmbed(file: File, mimeType: string, sourceLabel: string): Promise<ParsedOutput> {
  return {
    mode: "embed",
    embedUrl: await createEmbedUrl(file, mimeType),
    embedMimeType: mimeType,
    notes: [`Ebook mode: ${sourceLabel} direct display`, `File size: ${formatBytes(file.size)}`],
    kind: "ebook",
  };
}

async function parseEbookFallback(file: File, sourceLabel: string): Promise<ParsedOutput> {
  const buffer = await file.arrayBuffer();
  const extracted = extractLikelyTextFromBinary(buffer);
  const fallback = extracted || "Ebook format opened in compatibility mode. Structured chapter extraction is unavailable for this file.";
  const { value, truncated } = trimText(fallback);
  const notes = [`Ebook mode: ${sourceLabel} compatibility fallback`];
  if (truncated) {
    notes.push("Content truncated");
  }

  return {
    mode: "html",
    html: withShell(`<pre>${escapeHtml(value)}</pre>`, "reader-prose-ebook"),
    notes,
    kind: "ebook",
  };
}

async function parseEbook(file: File): Promise<ParsedOutput> {
  const extension = getFileExtension(file.name);
  if (extension === "epub") {
    try {
      return await parseEpub(file);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown EPUB parse error";
      const fallback = await parseEbookFallback(file, "EPUB");
      return {
        ...fallback,
        notes: [...fallback.notes, `Parse error: ${message}`],
      };
    }
  }

  if (extension === "fb2") {
    return parseFb2(file);
  }

  if (extension === "xps") {
    return parseEbookEmbed(file, file.type || "application/vnd.ms-xpsdocument", "XPS");
  }

  if (extension === "djvu" || extension === "djv") {
    return parseEbookEmbed(file, file.type || "image/vnd.djvu", "DJVU");
  }

  if (extension === "cbz") {
    const jszip = await import("jszip");
    const buffer = await file.arrayBuffer();
    const zip = await (jszip as any).loadAsync(buffer);
    const imageEntries = Object.keys(zip.files)
      .filter((name) => !zip.files[name]?.dir)
      .filter((name) => /\.(png|jpe?g|webp|gif|bmp|avif|svg)$/i.test(name))
      .sort((a, b) => a.localeCompare(b));

    if (!imageEntries.length) {
      return parseEbookFallback(file, "CBZ");
    }

    const maxPages = Math.min(imageEntries.length, 200);
    const sections: string[] = [];
    const objectUrls: string[] = [];

    for (let index = 0; index < maxPages; index += 1) {
      const entryName = imageEntries[index];
      const entry = zip.files[entryName];
      if (!entry) {
        continue;
      }
      const bytes = await entry.async("uint8array");
      const mimeType = extensionToImageMime(entryName);
      const rendered = createBinaryUrl(bytes, mimeType);
      if (rendered.revocable) {
        objectUrls.push(rendered.url);
      }
      sections.push(`
        <figure class="comic-page">
          <img src="${rendered.url}" alt="Page ${index + 1}" loading="lazy" decoding="async" />
          <figcaption>Page ${index + 1}</figcaption>
        </figure>
      `);
    }

    return {
      mode: "html",
      html: withShell(`<div class="comic-flow">${sections.join("")}</div>`, "reader-prose-ebook reader-prose-comic"),
      objectUrls,
      notes: [
        "Ebook mode: CBZ comic",
        `Pages rendered: ${sections.length}/${imageEntries.length}`,
      ],
      kind: "ebook",
    };
  }

  if (extension === "cbr") {
    return parseEbookFallback(file, "CBR");
  }

  const label = extension ? extension.toUpperCase() : "EBOOK";
  return parseEbookFallback(file, label);
}

async function parseMarkdown(file: File): Promise<ParsedOutput> {
  const text = await file.text();
  const { value, truncated } = trimText(text);

  const rendered = marked.parse(value, {
    gfm: true,
    breaks: true,
  });

  const safeHtml = DOMPurify.sanitize(rendered as string);
  const notes = ["Markdown rendered"];
  if (truncated) {
    notes.push("Content truncated");
  }

  return {
    mode: "html",
    html: withShell(safeHtml),
    notes,
    kind: "markdown",
  };
}

async function parseWord(file: File): Promise<ParsedOutput> {
  const ext = getFileExtension(file.name);

  if (ext === "docx" || ext === "odt") {
    try {
      const mammoth = await import("mammoth/mammoth.browser");
      const arrayBuffer = await file.arrayBuffer();
      const result = await (mammoth as any).convertToHtml({ arrayBuffer });
      const safeHtml = DOMPurify.sanitize(result.value || "<p>No readable content extracted.</p>");

      return {
        mode: "html",
        html: withShell(safeHtml),
        notes: ["Word/ODT structured parse"],
        kind: "word",
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown word parse error";
      const fallbackBuffer = await file.arrayBuffer();
      const extracted = extractLikelyTextFromBinary(fallbackBuffer);
      const fallbackText = extracted || "Could not structure-parse this document. Showing extracted text fallback.";
      const { value, truncated } = trimText(fallbackText);
      const notes = [`${ext.toUpperCase()} parse fallback`, `Parse error: ${message}`];
      if (truncated) {
        notes.push("Content truncated");
      }
      return {
        mode: "html",
        html: withShell(`<pre>${escapeHtml(value)}</pre>`),
        notes,
        kind: "word",
      };
    }
  }

  const legacyBuffer = await file.arrayBuffer();
  const extracted = extractLikelyTextFromBinary(legacyBuffer);
  const fallbackText = extracted || "Could not structure-parse this document. Showing extracted text fallback.";
  const { value, truncated } = trimText(fallbackText);

  const notes = ["Legacy DOC compatibility mode (text extraction)"];
  if (truncated) {
    notes.push("Content truncated");
  }

  return {
    mode: "html",
    html: withShell(`<pre>${escapeHtml(value)}</pre>`),
    notes,
    kind: "word",
  };
}

function decodeXmlEntities(value: string): string {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, "\"")
    .replace(/&apos;/g, "'");
}

function extractTextFromSlideXml(xml: string): string {
  const texts: string[] = [];
  const regex = /<a:t[^>]*>([\s\S]*?)<\/a:t>/gi;
  let match: RegExpExecArray | null = regex.exec(xml);
  while (match) {
    const decoded = decodeXmlEntities(match[1] ?? "");
    if (decoded.trim()) {
      texts.push(decoded);
    }
    match = regex.exec(xml);
  }

  return texts.join(" ").replace(/\s+/g, " ").trim();
}

function extractSlideIndex(entryName: string): number {
  const match = entryName.match(/slide(\d+)\.xml$/i);
  if (!match) {
    return Number.POSITIVE_INFINITY;
  }
  const parsed = Number.parseInt(match[1] ?? "", 10);
  return Number.isFinite(parsed) ? parsed : Number.POSITIVE_INFINITY;
}

export async function extractTextFromPptxBuffer(buffer: ArrayBuffer): Promise<string[]> {
  const jszip = await import("jszip");
  const zip = await (jszip as any).loadAsync(buffer);
  const slideEntries = Object.keys(zip.files)
    .filter((name) => name.startsWith("ppt/slides/slide") && name.toLowerCase().endsWith(".xml"))
    .sort((a, b) => extractSlideIndex(a) - extractSlideIndex(b));

  const slides: string[] = [];
  for (const entryName of slideEntries) {
    const entry = zip.files[entryName];
    if (!entry) {
      continue;
    }
    const xml = await entry.async("string");
    slides.push(extractTextFromSlideXml(xml));
  }

  return slides;
}

function renderTable(headers: string[], rows: string[][]): string {
  const thead = `<thead><tr>${headers.map((header) => `<th>${escapeHtml(header || "-")}</th>`).join("")}</tr></thead>`;
  const tbody = `<tbody>${rows
    .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell || "")}</td>`).join("")}</tr>`)
    .join("")}</tbody>`;

  return `<div class="table-wrap"><table>${thead}${tbody}</table></div>`;
}

async function parseSpreadsheet(file: File): Promise<ParsedOutput> {
  const xlsx = await import("xlsx");
  const arrayBuffer = await file.arrayBuffer();

  const workbook = xlsx.read(arrayBuffer, {
    type: "array",
    dense: true,
    raw: false,
    cellText: true,
  });

  const sheetChunks: string[] = [];
  const notes: string[] = [];

  for (const sheetName of workbook.SheetNames.slice(0, 8)) {
    const sheet = workbook.Sheets[sheetName];
    const matrix = xlsx.utils.sheet_to_json<string[]>(sheet, {
      header: 1,
      blankrows: false,
      raw: false,
      defval: "",
    }) as string[][];

    if (!matrix.length) {
      continue;
    }

    const sampledRows = matrix.slice(0, MAX_TABLE_ROWS).map((row) => row.slice(0, MAX_TABLE_COLS).map((cell) => `${cell}`));
    const [headerRow, ...bodyRows] = sampledRows;
    const headers = headerRow.length ? headerRow : new Array(bodyRows[0]?.length ?? 1).fill("Column");

    sheetChunks.push(`
      <section class="sheet-block">
        <h3>${escapeHtml(sheetName)}</h3>
        ${renderTable(headers, bodyRows)}
      </section>
    `);

    notes.push(`${sheetName}: ${matrix.length} rows`);
  }

  return {
    mode: "html",
    html: withShell(sheetChunks.join("")),
    notes: notes.length ? notes : ["No worksheet to display"],
    kind: "spreadsheet",
  };
}

function renderPresentationFallback(buffer: ArrayBuffer, baseNote: string, extraNotes: string[] = []): ParsedOutput {
  const extracted = extractLikelyTextFromBinary(buffer);
  const fallbackText = extracted || "Presentation format not structured-parsed. Showing extracted text fallback.";
  const { value, truncated } = trimText(fallbackText);
  const notes = [baseNote, ...extraNotes];
  if (truncated) {
    notes.push("Content truncated");
  }

  return {
    mode: "html",
    html: withShell(`<pre>${escapeHtml(value)}</pre>`),
    notes,
    kind: "presentation",
  };
}

async function parsePresentation(file: File): Promise<ParsedOutput> {
  const ext = getFileExtension(file.name);
  const buffer = await file.arrayBuffer();

  if (ext === "pptx") {
    try {
      const slides = await extractTextFromPptxBuffer(buffer);
      const slideCount = slides.length;
      const hasText = slides.some((slide) => slide.trim().length > 0);

      if (!slideCount || !hasText) {
        const extraNotes = slideCount === 0 ? ["No slide XML found in PPTX"] : [];
        return renderPresentationFallback(buffer, "PPTX fallback: binary text extraction", extraNotes);
      }

      const slideSections = slides.map((text, index) => {
        const safeText = escapeHtml(text || "(No readable text extracted from this slide.)");
        return `<section class="slide-block"><h3>Slide ${index + 1}</h3><p>${safeText}</p></section>`;
      });

      return {
        mode: "html",
        html: withShell(slideSections.join("")),
        notes: ["PPTX structured text extraction", `Slides parsed: ${slideCount}`],
        kind: "presentation",
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown PPTX parse error";
      return renderPresentationFallback(buffer, "PPTX fallback: binary text extraction", [`Parse error: ${message}`]);
    }
  }

  return renderPresentationFallback(buffer, "Legacy presentation fallback (text extraction)");
}

async function parseImage(file: File): Promise<ParsedOutput> {
  const url = URL.createObjectURL(file);

  return {
    mode: "image",
    imageUrl: url,
    notes: ["Image preview mode"],
    kind: "image",
  };
}

async function parseHtml(file: File): Promise<ParsedOutput> {
  const text = await file.text();
  const { value, truncated } = trimText(text);

  const safe = DOMPurify.sanitize(value);
  const notes = ["HTML safe preview"];
  if (truncated) {
    notes.push("Content truncated");
  }

  return {
    mode: "html",
    html: withShell(safe),
    notes,
    kind: "html",
  };
}

async function parseTextLike(file: File, structuredFormat: StructuredTextFormat | null): Promise<ParsedOutput> {
  if (structuredFormat) {
    return parseStructuredText(file, structuredFormat);
  }

  const text = await file.text();
  const { value, truncated } = trimText(text);

  const notes = ["Plain text mode"];
  if (truncated) {
    notes.push("Content truncated");
  }

  return {
    mode: "html",
    html: withShell(`<pre>${escapeHtml(value)}</pre>`),
    notes,
    kind: "text",
  };
}

async function parseBinary(file: File): Promise<ParsedOutput> {
  const buffer = await file.arrayBuffer();
  const extracted = extractLikelyTextFromBinary(buffer);
  const text = extracted || "Current format cannot be fully structured-rendered. Showing extracted text fallback.";
  const { value } = trimText(text);

  return {
    mode: "html",
    html: withShell(`<pre>${escapeHtml(value)}</pre>`),
    notes: ["Binary fallback parse", `File size: ${formatBytes(file.size)}`],
    kind: "binary",
  };
}

export type ParsedDocument = ParsedOutput;

function buildParserRegistry(): ParserRegistry<ParsedDocument> {
  return new ParserRegistry<ParsedDocument>()
    .register("pdf", ({ file }) => parsePdf(file))
    .register("markdown", ({ file }) => parseMarkdown(file))
    .register("word", ({ file }) => parseWord(file))
    .register("presentation", ({ file }) => parsePresentation(file))
    .register("spreadsheet", ({ file }) => parseSpreadsheet(file))
    .register("ebook", ({ file }) => parseEbook(file))
    .register("image", ({ file }) => parseImage(file))
    .register("html", ({ file }) => parseHtml(file))
    .register("text", ({ file, structuredFormat }) => parseTextLike(file, structuredFormat))
    .register("binary", ({ file }) => parseBinary(file));
}

const parserRegistry = buildParserRegistry();

export async function parseDocument(file: File): Promise<ParsedDocument> {
  const kind = inferFileKind(file.name, file.type);

  const context: ParserContext = {
    file,
    kind,
    structuredFormat: kind === "text" ? inferStructuredTextFormat(file.name, file.type) : null,
  };

  return parserRegistry.dispatch(context, ({ file: fallbackFile }) => parseBinary(fallbackFile));
}
