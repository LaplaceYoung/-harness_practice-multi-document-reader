const TEXT_EXTENSIONS = new Set([
  "txt",
  "md",
  "markdown",
  "mdx",
  "rst",
  "adoc",
  "org",
  "tex",
  "csv",
  "tsv",
  "json",
  "jsonc",
  "yaml",
  "yml",
  "xml",
  "html",
  "htm",
  "css",
  "js",
  "mjs",
  "cjs",
  "ts",
  "tsx",
  "jsx",
  "vue",
  "svelte",
  "py",
  "rb",
  "php",
  "kt",
  "kts",
  "swift",
  "rs",
  "c",
  "cc",
  "cpp",
  "h",
  "hpp",
  "cs",
  "go",
  "java",
  "sql",
  "sh",
  "bash",
  "zsh",
  "ps1",
  "bat",
  "cmd",
  "env",
  "cfg",
  "log",
  "ini",
  "conf",
  "properties",
  "toml",
]);

const SPREADSHEET_EXTENSIONS = new Set(["xlsx", "xls", "csv", "tsv", "ods"]);

const WORD_EXTENSIONS = new Set(["doc", "docx", "odt", "rtf"]);
const PRESENTATION_EXTENSIONS = new Set(["ppt", "pptx", "odp"]);
const EBOOK_EXTENSIONS = new Set(["epub", "mobi", "azw3", "fb2", "xps", "djvu", "djv", "cbz", "cbr"]);

const IMAGE_EXTENSIONS = new Set(["png", "jpg", "jpeg", "gif", "webp", "bmp", "svg", "avif"]);
const NAME_BASED_TEXT_FILES = new Set(["dockerfile", "makefile", "rakefile", "gemfile"]);

export type FileKind =
  | "pdf"
  | "markdown"
  | "word"
  | "presentation"
  | "spreadsheet"
  | "ebook"
  | "image"
  | "html"
  | "text"
  | "binary";

export type StructuredTextFormat = "json" | "toml" | "yaml" | "ini" | "properties";

export function getFileExtension(fileName: string): string {
  const normalized = fileName.trim().toLowerCase();
  const index = normalized.lastIndexOf(".");
  return index >= 0 ? normalized.slice(index + 1) : "";
}

export function inferFileKind(fileName: string, mimeType: string): FileKind {
  const extension = getFileExtension(fileName);
  const normalizedName = fileName.trim().toLowerCase();
  const mime = mimeType.toLowerCase();

  if (mime.includes("pdf") || extension === "pdf") {
    return "pdf";
  }

  if (extension === "md" || extension === "markdown") {
    return "markdown";
  }

  const spreadsheetMime = mime.includes("spreadsheet") || mime.includes("excel") || mime.includes("sheet");
  const wordMime = mime.includes("word") || mime.includes("wordprocessingml") || mime.includes("rtf");
  const presentationMime = mime.includes("presentation") || mime.includes("powerpoint") || mime.includes("slideshow");

  if (SPREADSHEET_EXTENSIONS.has(extension) || spreadsheetMime) {
    return "spreadsheet";
  }

  if (WORD_EXTENSIONS.has(extension) || wordMime) {
    return "word";
  }

  if (PRESENTATION_EXTENSIONS.has(extension) || presentationMime) {
    return "presentation";
  }

  if (EBOOK_EXTENSIONS.has(extension) || mime.includes("epub") || mime.includes("mobipocket")) {
    return "ebook";
  }

  if (IMAGE_EXTENSIONS.has(extension) || mime.startsWith("image/")) {
    return "image";
  }

  if (extension === "html" || extension === "htm" || extension === "xhtml" || mime.includes("html")) {
    return "html";
  }

  if (TEXT_EXTENSIONS.has(extension) || NAME_BASED_TEXT_FILES.has(normalizedName) || mime.startsWith("text/")) {
    return "text";
  }

  return "binary";
}

export function inferStructuredTextFormat(fileName: string, mimeType: string): StructuredTextFormat | null {
  const extension = getFileExtension(fileName);
  const mime = mimeType.toLowerCase();

  if (extension === "json" || mime.includes("json")) {
    return "json";
  }

  if (extension === "toml" || mime.includes("toml")) {
    return "toml";
  }

  if (extension === "yaml" || extension === "yml" || mime.includes("yaml") || mime.includes("x-yaml")) {
    return "yaml";
  }

  if (extension === "ini" || extension === "conf" || mime.includes("ini") || mime.includes("x-ini")) {
    return "ini";
  }

  if (extension === "properties") {
    return "properties";
  }

  return null;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  return `${value.toFixed(value >= 100 ? 0 : 1)} ${units[unitIndex]}`;
}

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function extractLikelyTextFromBinary(buffer: ArrayBuffer): string {
  const utf8 = new TextDecoder("utf-8", { fatal: false }).decode(buffer);
  const utf16 = new TextDecoder("utf-16le", { fatal: false }).decode(buffer);

  const merged = `${utf8}\n${utf16}`;
  const matches = merged.match(/[\p{L}\p{N}][\p{L}\p{N}\p{P}\p{Zs}]{5,}/gu) ?? [];

  const deduped = new Set<string>();
  const normalized: string[] = [];

  for (const match of matches) {
    const line = match.replace(/\s+/g, " ").trim();
    if (line.length < 6 || deduped.has(line)) {
      continue;
    }

    deduped.add(line);
    normalized.push(line);

    if (normalized.length >= 600) {
      break;
    }
  }

  return normalized.join("\n");
}

export function toDocumentId(file: File): string {
  const seed = `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2)}`;
  return seed.replace(/[^a-zA-Z0-9-_]/g, "_");
}
