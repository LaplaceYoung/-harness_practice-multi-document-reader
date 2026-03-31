import { parseDocument, type ParsedDocument } from "./parsers";
import {
  buildSearchCursorKey,
  buildSearchCursorScopeKey,
  buildSearchIndexFromHtml,
  computeDocSearchMatches,
  getBookmarkGroupEntries,
  getSearchCursorIndex,
  migrateLegacyBookmarkGroups,
  migrateLegacySearchCursor,
  persistSession,
  resolveSearchCursorIndex,
  removeBookmark,
  restoreSession,
  saveBookmark,
  upsertSearchCursorIndex,
  updateRecentFiles,
  type BookmarkEntry,
  type RecentFileEntry,
} from "./lib/session";
import { createTranslator, detectBrowserLocale, type MessageDictionary } from "./lib/i18n";
import { emptyUiPreferences, loadUiPreferences, saveUiPreferences, type ReadingScale } from "./lib/ui-preferences";
import { escapeHtml, formatBytes, getFileExtension, inferFileKind, inferStructuredTextFormat, toDocumentId } from "./lib/utils";
import {
  isAvailable as isDesktopBridgeAvailable,
  pickFiles as pickFilesFromDesktop,
  reopenRecent as reopenRecentFromDesktop,
} from "./lib/desktop-bridge";

type ReaderStatus = "idle" | "loading" | "ready" | "error";
type TranslateFn = (key: keyof MessageDictionary | string) => string;

type ReaderDoc = {
  id: string;
  file: File;
  status: ReaderStatus;
  parsed?: ParsedDocument;
  error?: string;
  touchedAt: number;
  parseEpoch: number;
};

type CrossSearchResult = {
  docId: string;
  docName: string;
  count: number;
  snippet: string;
};

type CrossSearchCoverage = {
  indexed: number;
  total: number;
  filenameOnly: number;
};

type ReaderState = {
  docs: ReaderDoc[];
  activeId: string | null;
  maxParsedCache: number;
  dragActive: boolean;
  templateLoading: boolean;
  templateLoadError: string | null;
  ebookSpreadByDoc: Record<string, number>;
  searchQuery: string;
  searchHitCount: number;
  searchCurrentIndex: number;
  searchResults: CrossSearchResult[];
  crossSearchCoverage: CrossSearchCoverage;
  recentFiles: RecentFileEntry[];
  bookmarksByDoc: Record<string, BookmarkEntry[]>;
  searchCursorByDoc: Record<string, number>;
  restoredActiveDocName: string | null;
  recentReopenError: string | null;
  storyCollapsed: boolean;
  focusReading: boolean;
  readingScale: ReadingScale;
};

const READING_SCALES: readonly ReadingScale[] = ["small", "medium", "large"];
const APP_BASE_URL = import.meta.env.BASE_URL || "./";

function isReadingScale(value: string | undefined): value is ReadingScale {
  return value === "small" || value === "medium" || value === "large";
}

const ACCEPTED_TYPES = [
  ".pdf",
  ".doc",
  ".docx",
  ".ppt",
  ".pptx",
  ".odp",
  ".md",
  ".markdown",
  ".mdx",
  ".rst",
  ".adoc",
  ".org",
  ".tex",
  ".txt",
  ".rtf",
  ".odt",
  ".xlsx",
  ".xls",
  ".csv",
  ".tsv",
  ".ods",
  ".epub",
  ".mobi",
  ".azw3",
  ".fb2",
  ".xps",
  ".djvu",
  ".djv",
  ".cbz",
  ".cbr",
  ".json",
  ".jsonc",
  ".toml",
  ".yaml",
  ".yml",
  ".ini",
  ".conf",
  ".cfg",
  ".properties",
  ".xml",
  ".html",
  ".htm",
  ".xhtml",
  ".css",
  ".js",
  ".mjs",
  ".cjs",
  ".ts",
  ".tsx",
  ".jsx",
  ".vue",
  ".svelte",
  ".py",
  ".rb",
  ".php",
  ".go",
  ".java",
  ".sql",
  ".sh",
  ".bash",
  ".zsh",
  ".ps1",
  ".bat",
  ".cmd",
  ".env",
  ".log",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".svg",
  ".gif",
];

type StoryArtwork = {
  src: string;
  captionKey: string;
  altKey: string;
  toneClass: string;
};

const STORY_ARTWORK: StoryArtwork[] = [
  {
    src: "art/anthropic-collaboration.png",
    captionKey: "story.cardCollaboration",
    altKey: "story.altCollaboration",
    toneClass: "tone-sage",
  },
  {
    src: "art/anthropic-assembly.png",
    captionKey: "story.cardAssembly",
    altKey: "story.altAssembly",
    toneClass: "tone-sand",
  },
  {
    src: "art/anthropic-complexity.png",
    captionKey: "story.cardComplexity",
    altKey: "story.altComplexity",
    toneClass: "tone-ink",
  },
];

type TemplatePreviewEntry = {
  fileName: string;
  label: string;
};

const TEMPLATE_PREVIEW_CATALOG: readonly TemplatePreviewEntry[] = [
  { fileName: "sample.pdf", label: "PDF" },
  { fileName: "sample.epub", label: "EPUB" },
  { fileName: "sample.mobi", label: "MOBI" },
  { fileName: "sample.azw3", label: "AZW3" },
  { fileName: "sample.fb2", label: "FB2" },
  { fileName: "sample.cbz", label: "CBZ" },
  { fileName: "sample.cbr", label: "CBR" },
  { fileName: "sample.xps", label: "XPS" },
  { fileName: "sample.djvu", label: "DJVU" },
  { fileName: "sample.docx", label: "DOCX" },
  { fileName: "sample.doc", label: "DOC" },
  { fileName: "sample.rtf", label: "RTF" },
  { fileName: "sample.pptx", label: "PPTX" },
  { fileName: "sample.ppt", label: "PPT" },
  { fileName: "sample.odp", label: "ODP" },
  { fileName: "sample.xlsx", label: "XLSX" },
  { fileName: "sample.xls", label: "XLS" },
  { fileName: "sample.ods", label: "ODS" },
  { fileName: "sample.csv", label: "CSV" },
  { fileName: "sample.tsv", label: "TSV" },
  { fileName: "sample.json", label: "JSON" },
  { fileName: "sample.toml", label: "TOML" },
  { fileName: "sample.yaml", label: "YAML" },
  { fileName: "sample.ini", label: "INI" },
  { fileName: "sample.properties", label: "PROPERTIES" },
  { fileName: "sample.md", label: "MD" },
  { fileName: "sample.txt", label: "TXT" },
  { fileName: "sample.html", label: "HTML" },
  { fileName: "sample.xhtml", label: "XHTML" },
  { fileName: "sample.xml", label: "XML" },
];

const TEMPLATE_MIME_BY_EXT: Record<string, string> = {
  pdf: "application/pdf",
  epub: "application/epub+zip",
  mobi: "application/x-mobipocket-ebook",
  azw3: "application/vnd.amazon.ebook",
  fb2: "application/xml",
  cbz: "application/x-cbz",
  cbr: "application/x-cbr",
  xps: "application/vnd.ms-xpsdocument",
  djvu: "image/vnd.djvu",
  djv: "image/vnd.djvu",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  doc: "application/msword",
  rtf: "application/rtf",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ppt: "application/vnd.ms-powerpoint",
  odp: "application/vnd.oasis.opendocument.presentation",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  xls: "application/vnd.ms-excel",
  ods: "application/vnd.oasis.opendocument.spreadsheet",
  csv: "text/csv",
  tsv: "text/tab-separated-values",
  json: "application/json",
  toml: "application/toml",
  yaml: "application/x-yaml",
  yml: "application/x-yaml",
  ini: "text/plain",
  properties: "text/plain",
  md: "text/markdown",
  txt: "text/plain",
  html: "text/html",
  xhtml: "application/xhtml+xml",
  xml: "application/xml",
};

function statusLabel(status: ReaderStatus, t: TranslateFn): string {
  switch (status) {
    case "idle":
      return t("status.pending");
    case "loading":
      return t("status.parsing");
    case "ready":
      return t("status.ready");
    case "error":
      return t("status.error");
    default:
      return t("status.unknown");
  }
}

function statusBadgeClass(status: ReaderStatus): string {
  switch (status) {
    case "ready":
      return "badge ok";
    case "loading":
      return "badge running";
    case "error":
      return "badge error";
    case "idle":
    default:
      return "badge waiting";
  }
}

function revokeObjectUrl(url: string): void {
  const revoke = (URL as { revokeObjectURL?: (value: string) => void }).revokeObjectURL;
  if (typeof revoke === "function") {
    revoke(url);
  }
}

function releaseParsed(doc: ReaderDoc): void {
  for (const url of doc.parsed?.objectUrls ?? []) {
    revokeObjectUrl(url);
  }
  if (doc.parsed?.mode === "image" && doc.parsed.imageUrl) {
    revokeObjectUrl(doc.parsed.imageUrl);
  }
  if (doc.parsed?.mode === "embed" && doc.parsed.embedUrl) {
    revokeObjectUrl(doc.parsed.embedUrl);
  }
}

function releaseParsedPayload(parsed: ParsedDocument): void {
  for (const url of parsed.objectUrls ?? []) {
    revokeObjectUrl(url);
  }
  if (parsed.mode === "image" && parsed.imageUrl) {
    revokeObjectUrl(parsed.imageUrl);
  }
  if (parsed.mode === "embed" && parsed.embedUrl) {
    revokeObjectUrl(parsed.embedUrl);
  }
}

function humanKind(file: File, t: TranslateFn): string {
  const kind = inferFileKind(file.name, file.type);
  if (kind === "text") {
    const structured = inferStructuredTextFormat(file.name, file.type);
    if (structured) {
      return structured.toUpperCase();
    }
  }

  switch (kind) {
    case "pdf":
      return "PDF";
    case "word":
      return t("kind.word");
    case "presentation":
      return t("kind.presentation");
    case "spreadsheet":
      return t("kind.spreadsheet");
    case "ebook":
      return t("kind.ebook");
    case "markdown":
      return t("kind.markdown");
    case "image":
      return t("kind.image");
    case "html":
      return t("kind.html");
    case "text":
      return t("kind.text");
    case "binary":
    default:
      return t("kind.binary");
  }
}

function findDoc(state: ReaderState, id: string | null): ReaderDoc | undefined {
  if (!id) {
    return undefined;
  }

  return state.docs.find((doc) => doc.id === id);
}

function docSignature(file: File): string {
  return `${file.name}|${file.size}|${file.lastModified}`;
}

function readStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function escapeRegExp(raw: string): string {
  return raw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function clearSearchMarks(root: HTMLElement): void {
  const marks = root.querySelectorAll<HTMLElement>("mark[data-search-hit]");
  marks.forEach((mark) => {
    const text = document.createTextNode(mark.textContent ?? "");
    mark.replaceWith(text);
  });
}

function markSearchHits(root: HTMLElement, query: string): HTMLElement[] {
  const normalized = query.trim();
  if (!normalized) {
    return [];
  }

  const regex = new RegExp(escapeRegExp(normalized), "gi");
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];

  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (!node.nodeValue?.trim()) {
      continue;
    }

    const parent = node.parentElement;
    if (!parent || parent.closest("mark,script,style")) {
      continue;
    }

    textNodes.push(node);
  }

  const hits: HTMLElement[] = [];

  for (const textNode of textNodes) {
    const text = textNode.nodeValue ?? "";
    regex.lastIndex = 0;
    const matches = [...text.matchAll(regex)];
    if (!matches.length) {
      continue;
    }

    const fragment = document.createDocumentFragment();
    let cursor = 0;

    for (const match of matches) {
      const index = match.index ?? 0;
      if (index > cursor) {
        fragment.append(document.createTextNode(text.slice(cursor, index)));
      }

      const mark = document.createElement("mark");
      mark.dataset.searchHit = "1";
      mark.className = "search-hit";
      mark.textContent = match[0];
      fragment.append(mark);
      hits.push(mark);

      cursor = index + match[0].length;
    }

    if (cursor < text.length) {
      fragment.append(document.createTextNode(text.slice(cursor)));
    }

    textNode.replaceWith(fragment);
  }

  return hits;
}

function readLocalFilePath(file: File): string | undefined {
  const candidate = (file as File & { path?: unknown }).path;
  if (typeof candidate !== "string") {
    return undefined;
  }

  const normalized = candidate.trim();
  return normalized || undefined;
}

function toRecentFileEntry(file: File, fallbackPath?: string): RecentFileEntry {
  return {
    signature: docSignature(file),
    name: file.name,
    path: readLocalFilePath(file) ?? fallbackPath,
    size: file.size,
    lastModified: file.lastModified,
    mimeType: file.type,
    openedAt: Date.now(),
  };
}

function mimeFromTemplateName(fileName: string): string {
  const extension = getFileExtension(fileName);
  return TEMPLATE_MIME_BY_EXT[extension] || "application/octet-stream";
}

function resolveRuntimeAssetUrl(pathname: string): string {
  try {
    return new URL(pathname, new URL(APP_BASE_URL, window.location.href)).toString();
  } catch {
    const normalizedBase = APP_BASE_URL.endsWith("/") ? APP_BASE_URL : `${APP_BASE_URL}/`;
    return `${normalizedBase}${pathname}`.replace(/\/{2,}/g, "/").replace("./", "");
  }
}

export function mountReaderApp(target: HTMLElement): void {
  const storage = readStorage();
  const restored = storage ? restoreSession(storage) : null;
  const uiPreferences = storage ? loadUiPreferences(storage) : emptyUiPreferences();
  const locale = detectBrowserLocale(window.navigator);
  const t = createTranslator(locale);
  document.documentElement.lang = locale;

  const state: ReaderState = {
    docs: [],
    activeId: null,
    maxParsedCache: 4,
    dragActive: false,
    templateLoading: false,
    templateLoadError: null,
    ebookSpreadByDoc: {},
    searchQuery: restored?.searchQuery ?? "",
    searchHitCount: 0,
    searchCurrentIndex: 0,
    searchResults: [],
    crossSearchCoverage: {
      indexed: 0,
      total: 0,
      filenameOnly: 0,
    },
    recentFiles: restored?.recentFiles ?? [],
    bookmarksByDoc: restored?.bookmarksByDoc ?? {},
    searchCursorByDoc: restored?.searchCursorByDoc ?? {},
    restoredActiveDocName: restored?.activeDocName ?? null,
    recentReopenError: null,
    storyCollapsed: uiPreferences.storyCollapsed,
    focusReading: uiPreferences.focusReading,
    readingScale: uiPreferences.readingScale,
  };

  const formatSearchCount = (current: number, total: number): string => {
    if (total <= 0) {
      return `0 ${t("search.matches")}`;
    }
    return `${current}/${total} ${t("search.matches")}`;
  };

  const formatEbookSpreadCount = (current: number, total: number): string => {
    return `${current}/${total} ${t("reader.spreadUnit")}`;
  };

  const knownSignatures = new Set<string>();
  const desktopBridgeReady = isDesktopBridgeAvailable();

  const readFileInput = () => target.querySelector<HTMLInputElement>('[data-role="file-input"]');

  const cursorKeyForFile = (file: File): string => {
    return buildSearchCursorKey({
      name: file.name,
      size: file.size,
      lastModified: file.lastModified,
    });
  };

  const getDocCursor = (file: File, query = state.searchQuery): number => {
    const signatureKey = cursorKeyForFile(file);
    const legacyKey = file.name;
    const migrated = migrateLegacySearchCursor(state.searchCursorByDoc, signatureKey, legacyKey);
    if (migrated !== state.searchCursorByDoc) {
      state.searchCursorByDoc = migrated;
    }

    return getSearchCursorIndex(state.searchCursorByDoc, signatureKey, legacyKey, query);
  };

  const setDocCursor = (file: File, nextIndex: number, query = state.searchQuery): boolean => {
    const signatureKey = cursorKeyForFile(file);
    const targetKey = buildSearchCursorScopeKey(signatureKey, query);
    if (!targetKey) {
      return false;
    }

    const safeIndex = Math.max(0, Math.trunc(nextIndex));
    const hasTargetKey = Object.prototype.hasOwnProperty.call(state.searchCursorByDoc, targetKey);
    if (hasTargetKey && state.searchCursorByDoc[targetKey] === safeIndex) {
      return false;
    }

    const next = upsertSearchCursorIndex(state.searchCursorByDoc, targetKey, safeIndex);

    if (file.name !== signatureKey && Object.prototype.hasOwnProperty.call(next, file.name)) {
      delete next[file.name];
    }

    state.searchCursorByDoc = next;
    return true;
  };

  const clearDocCursor = (file: File): boolean => {
    const signatureKey = cursorKeyForFile(file);
    const legacyKey = file.name;
    const next: Record<string, number> = {};
    let changed = false;

    for (const [key, value] of Object.entries(state.searchCursorByDoc)) {
      const scopedSignaturePrefix = `${signatureKey}::q:`;
      const scopedLegacyPrefix = `${legacyKey}::q:`;
      const shouldDelete =
        key === signatureKey ||
        key === legacyKey ||
        key.startsWith(scopedSignaturePrefix) ||
        key.startsWith(scopedLegacyPrefix);

      if (shouldDelete) {
        changed = true;
        continue;
      }

      next[key] = value;
    }

    if (changed) {
      state.searchCursorByDoc = next;
    }

    return changed;
  };

  const readBookmarksForFile = (file: File): BookmarkEntry[] => {
    const signatureKey = cursorKeyForFile(file);
    return getBookmarkGroupEntries(state.bookmarksByDoc, signatureKey, file.name);
  };

  const migrateBookmarksForFile = (file: File): boolean => {
    const signatureKey = cursorKeyForFile(file);
    const migrated = migrateLegacyBookmarkGroups(state.bookmarksByDoc, signatureKey, file.name);
    if (migrated === state.bookmarksByDoc) {
      return false;
    }

    state.bookmarksByDoc = migrated;
    return true;
  };

  const writeBookmarksForFile = (file: File, entries: BookmarkEntry[]): void => {
    const signatureKey = cursorKeyForFile(file);
    const legacyKey = file.name;
    const next = {
      ...state.bookmarksByDoc,
      [signatureKey]: entries,
    };

    if (legacyKey !== signatureKey && Object.prototype.hasOwnProperty.call(next, legacyKey)) {
      delete next[legacyKey];
    }

    state.bookmarksByDoc = next;
  };

  const setActiveCursor = (nextIndex: number): boolean => {
    const safeIndex = Math.max(0, Math.trunc(nextIndex));
    const indexChanged = safeIndex !== state.searchCurrentIndex;
    state.searchCurrentIndex = safeIndex;

    let cursorChanged = false;
    const activeDoc = findDoc(state, state.activeId);
    if (activeDoc) {
      cursorChanged = setDocCursor(activeDoc.file, safeIndex, state.searchQuery);
    }

    return indexChanged || cursorChanged;
  };

  const persistState = (): void => {
    if (!storage) {
      return;
    }

    const active = findDoc(state, state.activeId);
    persistSession(storage, {
      activeDocName: active?.file.name ?? state.restoredActiveDocName ?? null,
      searchQuery: state.searchQuery,
      recentFiles: state.recentFiles,
      bookmarksByDoc: state.bookmarksByDoc,
      searchCursorByDoc: state.searchCursorByDoc,
    });
  };

  const persistUiPreferences = (): void => {
    if (!storage) {
      return;
    }

    saveUiPreferences(storage, {
      storyCollapsed: state.storyCollapsed,
      focusReading: state.focusReading,
      readingScale: state.readingScale,
      updatedAt: Date.now(),
    });
  };

  const computeCrossSearch = (): void => {
    const searchableDocs = state.docs.filter((doc) => doc.file.name.trim().length > 0);
    let indexed = 0;
    let filenameOnly = 0;
    const query = state.searchQuery.trim();
    if (!query) {
      for (const doc of searchableDocs) {
        const parsedText = doc.parsed?.mode === "html" && doc.parsed.html ? buildSearchIndexFromHtml(doc.parsed.html) : "";
        if (parsedText) {
          indexed += 1;
        } else {
          filenameOnly += 1;
        }
      }
      state.crossSearchCoverage = {
        indexed,
        total: searchableDocs.length,
        filenameOnly,
      };
      state.searchResults = [];
      return;
    }

    const results: CrossSearchResult[] = [];
    for (const doc of searchableDocs) {
      const parsedText = doc.parsed?.mode === "html" && doc.parsed.html ? buildSearchIndexFromHtml(doc.parsed.html) : "";
      if (parsedText) {
        indexed += 1;
      } else {
        filenameOnly += 1;
      }
      const corpus = `${doc.file.name} ${parsedText}`.trim();
      const summary = computeDocSearchMatches(corpus, query);
      if (!summary.count) {
        continue;
      }

      results.push({
        docId: doc.id,
        docName: doc.file.name,
        count: summary.count,
        snippet: summary.snippet,
      });
    }

    state.crossSearchCoverage = {
      indexed,
      total: searchableDocs.length,
      filenameOnly,
    };
    state.searchResults = results.sort((a, b) => b.count - a.count);
  };

  const decorateSearchHits = (): void => {
    const container = target.querySelector<HTMLElement>("[data-role='viewer-content']");
    const countNode = target.querySelector<HTMLElement>("[data-role='search-count']");
    if (!container) {
      state.searchHitCount = 0;
      if (countNode) {
        countNode.textContent = formatSearchCount(0, 0);
      }
      return;
    }

    clearSearchMarks(container);
    const hits = markSearchHits(container, state.searchQuery);
    state.searchHitCount = hits.length;

    if (!hits.length) {
      if (setActiveCursor(0)) {
        persistState();
      }
      if (countNode) {
        countNode.textContent = state.searchQuery.trim() ? formatSearchCount(0, 0) : t("search.typePrompt");
      }
      return;
    }

    const clampedIndex = resolveSearchCursorIndex(state.searchCurrentIndex, hits.length);
    if (setActiveCursor(clampedIndex)) {
      persistState();
    }

    const current = hits[state.searchCurrentIndex];
    current.classList.add("current-hit");
    current.scrollIntoView({ behavior: "smooth", block: "center" });

    if (countNode) {
      countNode.textContent = formatSearchCount(state.searchCurrentIndex + 1, hits.length);
    }
  };

  const evictCacheIfNeeded = (): void => {
    const parsedDocs = state.docs.filter((doc) => doc.parsed);
    if (parsedDocs.length <= state.maxParsedCache) {
      return;
    }

    const sorted = [...parsedDocs].sort((a, b) => b.touchedAt - a.touchedAt);
    const toEvict = sorted.slice(state.maxParsedCache);

    for (const doc of toEvict) {
      if (doc.id === state.activeId) {
        continue;
      }
      releaseParsed(doc);
      doc.parsed = undefined;
      doc.status = "idle";
      doc.error = undefined;
    }
  };

  const getActiveEbookViewport = (): HTMLElement | null => {
    return target.querySelector<HTMLElement>("[data-role='ebook-viewport']");
  };

  const measureEbookViewport = (viewport: HTMLElement): { current: number; total: number; width: number } => {
    const width = Math.max(1, viewport.clientWidth);
    const maxScroll = Math.max(0, viewport.scrollWidth - width);
    const total = maxScroll === 0 ? 1 : Math.round(maxScroll / width) + 1;
    const current = Math.min(total - 1, Math.max(0, Math.round(viewport.scrollLeft / width)));
    return { current, total, width };
  };

  const syncEbookViewportUi = (viewport: HTMLElement): void => {
    const docId = viewport.dataset.docId;
    if (!docId) {
      return;
    }

    const { current, total } = measureEbookViewport(viewport);
    state.ebookSpreadByDoc[docId] = current;

    const countNode = target.querySelector<HTMLElement>("[data-role='ebook-count']");
    if (countNode) {
      countNode.textContent = formatEbookSpreadCount(current + 1, total);
    }

    const prevButton = target.querySelector<HTMLButtonElement>("[data-action='ebook-prev']");
    if (prevButton) {
      prevButton.disabled = current <= 0;
    }

    const nextButton = target.querySelector<HTMLButtonElement>("[data-action='ebook-next']");
    if (nextButton) {
      nextButton.disabled = current >= total - 1;
    }
  };

  const restoreEbookViewport = (viewport: HTMLElement): void => {
    const docId = viewport.dataset.docId;
    if (!docId) {
      return;
    }

    const savedSpread = Math.max(0, state.ebookSpreadByDoc[docId] ?? 0);
    const width = Math.max(1, viewport.clientWidth);
    viewport.scrollLeft = savedSpread * width;
    syncEbookViewportUi(viewport);
  };

  const shiftEbookSpread = (delta: number): void => {
    const viewport = getActiveEbookViewport();
    if (!viewport) {
      return;
    }

    const { current, total, width } = measureEbookViewport(viewport);
    const next = Math.max(0, Math.min(total - 1, current + delta));
    const docId = viewport.dataset.docId;
    if (docId) {
      state.ebookSpreadByDoc[docId] = next;
    }

    if (typeof viewport.scrollTo === "function") {
      viewport.scrollTo({
        left: next * width,
        behavior: "smooth",
      });
    } else {
      viewport.scrollLeft = next * width;
    }

    window.setTimeout(() => {
      syncEbookViewportUi(viewport);
    }, 180);
  };

  const ensureActiveParsed = async (): Promise<void> => {
    const activeDoc = findDoc(state, state.activeId);
    if (!activeDoc || activeDoc.status === "loading" || activeDoc.status === "ready") {
      return;
    }

    activeDoc.status = "loading";
    activeDoc.error = undefined;
    activeDoc.parseEpoch += 1;
    const thisEpoch = activeDoc.parseEpoch;
    render();

    try {
      const parsed = await parseDocument(activeDoc.file);

      if (activeDoc.parseEpoch !== thisEpoch) {
        releaseParsedPayload(parsed);
        return;
      }

      releaseParsed(activeDoc);
      activeDoc.parsed = parsed;
      activeDoc.status = "ready";
      activeDoc.touchedAt = Date.now();
      evictCacheIfNeeded();
      computeCrossSearch();
    } catch (error) {
      activeDoc.status = "error";
      activeDoc.error = error instanceof Error ? error.message : t("viewer.unknownError");
    }

    render();
  };

  const openFileBatch = (files: readonly File[], pathOverrides: Record<string, string | undefined> = {}): void => {
    if (!files.length) {
      return;
    }

    const created: ReaderDoc[] = [];
    const recents: RecentFileEntry[] = [];

    for (const file of files) {
      const signature = docSignature(file);
      recents.push(toRecentFileEntry(file, pathOverrides[signature]));
      if (knownSignatures.has(signature)) {
        continue;
      }

      knownSignatures.add(signature);
      created.push({
        id: toDocumentId(file),
        file,
        status: "idle",
        touchedAt: Date.now(),
        parseEpoch: 0,
      });
    }

    state.recentReopenError = null;
    state.templateLoadError = null;
    state.recentFiles = updateRecentFiles(state.recentFiles, recents);

    if (!created.length) {
      persistState();
      render();
      return;
    }

    state.docs = [...created, ...state.docs];

    const restoredDoc = state.restoredActiveDocName
      ? state.docs.find((doc) => doc.file.name === state.restoredActiveDocName)
      : undefined;

    state.activeId = restoredDoc?.id ?? created[0].id;
    const activeDoc = findDoc(state, state.activeId);
    if (activeDoc) {
      state.searchCurrentIndex = getDocCursor(activeDoc.file, state.searchQuery);
      migrateBookmarksForFile(activeDoc.file);
    }
    computeCrossSearch();
    persistState();
    render();
    void ensureActiveParsed();
  };

  const openFiles = (list: FileList | null): void => {
    if (!list?.length) {
      return;
    }

    openFileBatch(Array.from(list));
  };

  const resolveTemplateHttpUrl = (fileName: string): string => {
    return new URL(`templates/${encodeURIComponent(fileName)}`, window.location.href).toString();
  };

  const resolveTemplateLocalPath = (fileName: string): string | null => {
    try {
      const current = new URL(window.location.href);
      if (current.protocol !== "file:") {
        return null;
      }

      let pathname = decodeURIComponent(current.pathname);
      if (/^\/[a-zA-Z]:\//.test(pathname)) {
        pathname = pathname.slice(1);
      }
      const baseDir = pathname.replace(/[^/\\]+$/, "");
      const normalizedBase = baseDir.replace(/\\/g, "/");
      return `${normalizedBase}templates/${fileName}`;
    } catch {
      return null;
    }
  };

  const createFileFromDesktopPayload = (payload: Awaited<ReturnType<typeof reopenRecentFromDesktop>>): File => {
    const normalizedBytes = new Uint8Array(payload.bytes.byteLength);
    normalizedBytes.set(payload.bytes);
    return new File([normalizedBytes], payload.name, {
      type: payload.mimeType,
      lastModified: payload.lastModified,
    });
  };

  const openFilesFromDesktopPicker = async (): Promise<void> => {
    if (!desktopBridgeReady) {
      readFileInput()?.click();
      return;
    }

    state.recentReopenError = null;
    try {
      const picked = await pickFilesFromDesktop();
      if (!picked.length) {
        return;
      }

      const files: File[] = [];
      const pathOverrides: Record<string, string | undefined> = {};
      for (const payload of picked) {
        const file = createFileFromDesktopPayload(payload);
        if (payload.path) {
          try {
            Object.defineProperty(file, "path", {
              value: payload.path,
              configurable: true,
            });
          } catch {
            // Browser File may not allow custom path injection.
          }
        }

        files.push(file);
        if (payload.path) {
          pathOverrides[docSignature(file)] = payload.path;
        }
      }

      openFileBatch(files, pathOverrides);
    } catch (error) {
      const detail = error instanceof Error ? error.message : t("viewer.unknownError");
      state.recentReopenError = `${t("recent.reopenFailed")}: ${detail}`;
      render();
    }
  };

  const loadTemplateByName = async (fileName: string): Promise<{ file: File; pathOverride?: string }> => {
    const templateUrl = resolveTemplateHttpUrl(fileName);

    try {
      const response = await fetch(templateUrl);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const blob = await response.blob();
      const bytes = await blob.arrayBuffer();
      const type = blob.type || mimeFromTemplateName(fileName);
      return {
        file: new File([bytes], fileName, {
          type,
          lastModified: Date.now(),
        }),
      };
    } catch (error) {
      if (!desktopBridgeReady) {
        throw error;
      }

      const localPath = resolveTemplateLocalPath(fileName);
      if (!localPath) {
        throw error;
      }

      const reopened = await reopenRecentFromDesktop(localPath);
      const file = createFileFromDesktopPayload(reopened);
      try {
        Object.defineProperty(file, "path", {
          value: localPath,
          configurable: true,
        });
      } catch {
        // Browser File may not allow custom path injection.
      }
      return {
        file,
        pathOverride: localPath,
      };
    }
  };

  const loadTemplateBatch = async (fileNames: readonly string[]): Promise<void> => {
    if (!fileNames.length) {
      return;
    }

    state.templateLoadError = null;
    state.templateLoading = true;
    render();

    try {
      const loaded = await Promise.all(fileNames.map((name) => loadTemplateByName(name)));
      const files = loaded.map((item) => item.file);
      const pathOverrides: Record<string, string | undefined> = {};
      for (const item of loaded) {
        if (!item.pathOverride) {
          continue;
        }
        pathOverrides[docSignature(item.file)] = item.pathOverride;
      }
      openFileBatch(files, pathOverrides);
      state.templateLoading = false;
      state.templateLoadError = null;
      render();
    } catch (error) {
      state.templateLoading = false;
      const detail = error instanceof Error ? error.message : t("viewer.unknownError");
      state.templateLoadError = `${t("template.loadFailed")}: ${detail}`;
      render();
    }
  };

  const reopenRecentBySignature = async (signature: string): Promise<void> => {
    const entry = state.recentFiles.find((item) => item.signature === signature);
    if (!entry) {
      return;
    }

    const openDoc = state.docs.find((doc) => docSignature(doc.file) === entry.signature);
    if (openDoc) {
      selectDoc(openDoc.id);
      return;
    }

    if (!entry.path || !desktopBridgeReady) {
      state.recentReopenError = t("recent.reopenUnavailable");
      render();
      return;
    }

    try {
      const reopened = await reopenRecentFromDesktop(entry.path);
      const reopenedFile = createFileFromDesktopPayload(reopened);

      try {
        Object.defineProperty(reopenedFile, "path", {
          value: entry.path,
          configurable: true,
        });
      } catch {
        // Ignore runtime environments that disallow adding File.path.
      }

      openFileBatch([reopenedFile], { [docSignature(reopenedFile)]: entry.path });
    } catch (error) {
      const detail = error instanceof Error ? error.message : t("viewer.unknownError");
      state.recentReopenError = `${t("recent.reopenFailed")}: ${detail}`;
      render();
    }
  };

  const closeDoc = (id: string): void => {
    const index = state.docs.findIndex((doc) => doc.id === id);
    if (index === -1) {
      return;
    }

    const doc = state.docs[index];
    knownSignatures.delete(docSignature(doc.file));
    delete state.ebookSpreadByDoc[doc.id];
    clearDocCursor(doc.file);
    releaseParsed(doc);
    state.docs.splice(index, 1);

    if (state.activeId === id) {
      state.activeId = state.docs[index]?.id ?? state.docs[index - 1]?.id ?? state.docs[0]?.id ?? null;
      const nextActive = findDoc(state, state.activeId);
      state.searchCurrentIndex = nextActive ? getDocCursor(nextActive.file, state.searchQuery) : 0;
      void ensureActiveParsed();
    }

    computeCrossSearch();
    persistState();
    render();
  };

  const selectDoc = (id: string): void => {
    const selected = findDoc(state, id);
    if (!selected) {
      return;
    }

    state.activeId = id;
    state.restoredActiveDocName = selected.file.name;
    state.searchCurrentIndex = getDocCursor(selected.file, state.searchQuery);
    migrateBookmarksForFile(selected.file);
    selected.touchedAt = Date.now();
    persistState();
    render();
    void ensureActiveParsed();
  };

  const clearDrag = (): void => {
    if (!state.dragActive) {
      return;
    }

    state.dragActive = false;
    render();
  };

  const toggleStoryStrip = (): void => {
    state.storyCollapsed = !state.storyCollapsed;
    persistUiPreferences();
    render();
  };

  const toggleFocusReading = (): void => {
    state.focusReading = !state.focusReading;
    persistUiPreferences();
    render();
  };

  const setReadingScalePreset = (scale: ReadingScale): void => {
    if (state.readingScale === scale) {
      return;
    }

    state.readingScale = scale;
    persistUiPreferences();
    render();
  };

  const setSearchQuery = (next: string): void => {
    state.searchQuery = next;
    const activeDoc = findDoc(state, state.activeId);
    state.searchCurrentIndex = activeDoc ? getDocCursor(activeDoc.file, next) : 0;
    if (activeDoc) {
      setDocCursor(activeDoc.file, state.searchCurrentIndex, next);
    }
    computeCrossSearch();
    persistState();
    render();
  };

  const shiftSearchHit = (delta: number): void => {
    if (!state.searchHitCount) {
      return;
    }

    const modulo = state.searchHitCount;
    const next = (state.searchCurrentIndex + delta + modulo) % modulo;
    setActiveCursor(next);
    persistState();
    decorateSearchHits();
  };

  const addBookmarkFromSearch = (): void => {
    const activeDoc = findDoc(state, state.activeId);
    const query = state.searchQuery.trim();
    if (!activeDoc || !query || state.searchHitCount === 0) {
      return;
    }

    const docKey = activeDoc.file.name;
    const current = readBookmarksForFile(activeDoc.file);
    const next = saveBookmark(current, {
      docName: docKey,
      label: `${query} #${state.searchCurrentIndex + 1}`,
      query,
      hitIndex: state.searchCurrentIndex,
      createdAt: Date.now(),
    });

    writeBookmarksForFile(activeDoc.file, next);

    persistState();
    render();
  };

  const jumpToBookmark = (bookmarkId: string): void => {
    const activeDoc = findDoc(state, state.activeId);
    if (!activeDoc) {
      return;
    }

    const bookmarks = readBookmarksForFile(activeDoc.file);
    const targetBookmark = bookmarks.find((entry) => entry.id === bookmarkId);
    if (!targetBookmark) {
      return;
    }

    state.searchQuery = targetBookmark.query;
    setActiveCursor(Math.max(0, targetBookmark.hitIndex));
    computeCrossSearch();
    persistState();
    render();
  };

  const deleteBookmarkById = (bookmarkId: string): void => {
    const activeDoc = findDoc(state, state.activeId);
    if (!activeDoc) {
      return;
    }

    const next = removeBookmark(readBookmarksForFile(activeDoc.file), bookmarkId);
    writeBookmarksForFile(activeDoc.file, next);

    persistState();
    render();
  };

  const renderEmpty = (): string => {
    return `
      <section class="empty-state">
        <p class="eyebrow">${t("empty.eyebrow")}</p>
        <h2>${t("empty.title")}</h2>
        <p>${t("empty.description")}</p>
      </section>
    `;
  };

  const renderActiveDocument = (doc: ReaderDoc): string => {
    if (doc.status === "loading") {
      return `<section class="viewer-loading"><div class="spinner"></div><p>${t("viewer.parsing")} ${escapeHtml(doc.file.name)}...</p></section>`;
    }

    if (doc.status === "error") {
      return `<section class="viewer-error"><h3>${t("viewer.parseFailed")}</h3><p>${escapeHtml(doc.error || t("viewer.unknownError"))}</p></section>`;
    }

    if (doc.status !== "ready" || !doc.parsed) {
      return `<section class="viewer-loading"><div class="spinner"></div><p>${t("viewer.queued")}</p></section>`;
    }

    const notes = doc.parsed.notes.map((note) => `<li>${escapeHtml(note)}</li>`).join("");

    if (doc.parsed.mode === "image") {
      return `
        <section class="viewer-meta">
          <ul>${notes}</ul>
        </section>
        <section class="viewer-image-wrap">
          <img src="${doc.parsed.imageUrl}" alt="${escapeHtml(doc.file.name)}" class="viewer-image" />
        </section>
      `;
    }

    if (doc.parsed.mode === "embed") {
      const embedMime = escapeHtml(doc.parsed.embedMimeType || "application/octet-stream");
      const embedUrl = escapeHtml(doc.parsed.embedUrl || "");
      const embedClass = doc.parsed.kind === "pdf" || doc.parsed.kind === "ebook" ? "viewer-embed-wrap ebook-stage" : "viewer-embed-wrap";

      return `
        <section class="viewer-meta">
          <ul>${notes}</ul>
        </section>
        <section class="${embedClass}">
          <object data="${embedUrl}" type="${embedMime}" class="viewer-embed" aria-label="${escapeHtml(doc.file.name)}">
            <p class="viewer-embed-fallback">${t("viewer.embedFallback")}</p>
          </object>
        </section>
      `;
    }

    if (doc.parsed.kind === "ebook") {
      return `
        <section class="viewer-meta viewer-meta-ebook">
          <ul>${notes}</ul>
          <div class="ebook-toolbar">
            <button type="button" class="ghost-btn ebook-nav-btn" data-action="ebook-prev">${t("action.prevPage")}</button>
            <span class="ebook-count" data-role="ebook-count">${formatEbookSpreadCount((state.ebookSpreadByDoc[doc.id] ?? 0) + 1, 1)}</span>
            <button type="button" class="ghost-btn ebook-nav-btn" data-action="ebook-next">${t("action.nextPage")}</button>
          </div>
        </section>
        <section class="ebook-stage-shell">
          <div class="ebook-stage-frame">
            <div class="ebook-viewport" data-role="ebook-viewport" data-doc-id="${doc.id}">
              <section class="viewer-content ebook-content ebook-paged-content" data-role="viewer-content">${doc.parsed.html || ""}</section>
            </div>
          </div>
        </section>
      `;
    }

    const contentClass = "viewer-content";
    return `
      <section class="viewer-meta">
        <ul>${notes}</ul>
      </section>
      <section class="${contentClass}" data-role="viewer-content">${doc.parsed.html || ""}</section>
    `;
  };

  const render = (): void => {
    const activeDoc = findDoc(state, state.activeId);
    const activeBookmarks = activeDoc ? readBookmarksForFile(activeDoc.file) : [];
    const compactModeStatus = state.storyCollapsed ? t("hint.compactOn") : t("hint.compactOff");
    const focusModeStatus = state.focusReading ? t("hint.focusOn") : t("hint.focusOff");
    const readingScaleToken =
      state.readingScale === "small"
        ? t("reader.scaleSmall")
        : state.readingScale === "large"
          ? t("reader.scaleLarge")
          : t("reader.scaleMedium");
    const topbarHint = `${state.docs.length} ${t("hint.docs")} | ${t("hint.parsedCache")} ${state.maxParsedCache} | ${t("hint.compactMode")} ${compactModeStatus} (${t("hint.compactShortcut")}) | ${t("hint.focusMode")} ${focusModeStatus} (${t("hint.focusShortcut")}) | ${t("reader.scaleLabel")} ${readingScaleToken}`;

    target.innerHTML = `
      <div class="shell ${state.dragActive ? "drag-active" : ""} ${state.focusReading ? "focus-reading" : ""}" data-reading-scale="${state.readingScale}">
        <header class="topbar">
          <div>
            <p class="eyebrow">${t("app.eyebrow")}</p>
            <h1>${t("app.name")}</h1>
          </div>
          <div class="toolbar">
            <div class="toolbar-actions">
              <button type="button" class="open-btn" data-action="open-picker">${t("action.openFiles")}</button>
              <button type="button" class="ghost-btn focus-toggle-btn" data-action="focus-toggle">
                ${state.focusReading ? t("action.exitFocusReading") : t("action.enterFocusReading")}
              </button>
            </div>
            <p class="hint">${topbarHint}</p>
          </div>
          <input data-role="file-input" type="file" multiple accept="${ACCEPTED_TYPES.join(",")}" hidden />
        </header>

        <section class="story-strip ${state.storyCollapsed ? "is-collapsed" : ""}" aria-label="${t("story.title")}">
          <div class="story-copy">
            <div class="story-head">
              <div>
                <p class="eyebrow">${t("story.eyebrow")}</p>
                <h2>${t("story.title")}</h2>
              </div>
              <button
                type="button"
                class="story-toggle"
                data-action="story-toggle"
                aria-expanded="${state.storyCollapsed ? "false" : "true"}"
              >${state.storyCollapsed ? t("action.expandVisuals") : t("action.collapseVisuals")}</button>
            </div>
            <p>${t("story.description")}</p>
          </div>
          ${
            state.storyCollapsed
              ? ""
              : `
          <div class="story-gallery">
            ${STORY_ARTWORK.map(
              (art, index) => `
              <figure class="story-card ${art.toneClass}" style="--card-delay:${index * 80}ms">
                <img src="${resolveRuntimeAssetUrl(art.src)}" alt="${t(art.altKey)}" loading="lazy" decoding="async" />
                <figcaption>${t(art.captionKey)}</figcaption>
              </figure>
            `,
            ).join("")}
          </div>
          `
          }
        </section>

        <section class="workspace">
          <aside class="library" data-role="drop-zone">
            <h2>${t("library.title")}</h2>
            <p class="drop-tips">${t("library.dropTips")}</p>
            <section class="template-panel">
              <div class="template-panel-head">
                <h3>${t("template.title")}</h3>
                <button type="button" class="ghost-btn template-all-btn" data-action="load-template-pack">
                  ${state.templateLoading ? t("template.loading") : t("template.loadAll")}
                </button>
              </div>
              <ul class="template-list">
                ${TEMPLATE_PREVIEW_CATALOG.map(
                  (entry) => `
                    <li>
                      <button
                        type="button"
                        class="template-item"
                        data-action="load-template"
                        data-template-file="${entry.fileName}"
                      >${entry.label}</button>
                    </li>
                  `,
                ).join("")}
              </ul>
              ${state.templateLoadError ? `<p class="template-error">${escapeHtml(state.templateLoadError)}</p>` : ""}
            </section>
            <ul class="doc-list">
              ${state.docs
                .map(
                  (doc) => `
                <li class="doc-item ${doc.id === state.activeId ? "active" : ""}">
                  <button type="button" data-action="select-doc" data-doc-id="${doc.id}" class="doc-main">
                    <span class="doc-name">${escapeHtml(doc.file.name)}</span>
                    <span class="doc-sub">${humanKind(doc.file, t)} | ${formatBytes(doc.file.size)}</span>
                  </button>
                  <div class="doc-meta">
                    <span class="${statusBadgeClass(doc.status)}">${statusLabel(doc.status, t)}</span>
                    <button type="button" class="close-btn" data-action="close-doc" data-doc-id="${doc.id}" aria-label="${t("action.closeDocument")}">x</button>
                  </div>
                </li>
              `,
                )
                .join("")}
            </ul>

            <section class="recent-panel">
              <h3>${t("recent.title")}</h3>
              <ul class="recent-list">
                ${state.recentFiles
                  .slice(0, 8)
                  .map((entry) => {
                    const openDoc = state.docs.find((doc) => docSignature(doc.file) === entry.signature);
                    const canReopen = Boolean(entry.path && desktopBridgeReady);
                    const isActionable = Boolean(openDoc || canReopen);
                    return `
                      <li>
                        <button
                          type="button"
                          class="recent-item ${isActionable ? "" : "disabled"}"
                          data-action="recent-doc"
                          data-doc-id="${openDoc?.id || ""}"
                          data-recent-signature="${entry.signature}"
                        >
                          <span>${escapeHtml(entry.name)}</span>
                          <small>${formatBytes(entry.size)}</small>
                        </button>
                      </li>
                    `;
                  })
                  .join("")}
              </ul>
              ${state.recentReopenError ? `<p class="recent-error">${escapeHtml(state.recentReopenError)}</p>` : ""}
            </section>

            ${
              state.searchQuery.trim()
                ? `
              <section class="cross-search-panel">
                <h3>${t("search.crossDocsTitle")}</h3>
                <p class="cross-search-coverage">
                  <span>${t("search.coverageIndexed")} ${state.crossSearchCoverage.indexed}/${state.crossSearchCoverage.total}</span>
                  <small>${
                    state.crossSearchCoverage.filenameOnly > 0
                      ? `${state.crossSearchCoverage.filenameOnly} ${t("search.coverageFilenameOnly")}`
                      : t("search.coverageReady")
                  }</small>
                </p>
                <ul class="cross-search-list">
                  ${state.searchResults
                    .map(
                      (result) => `
                    <li>
                      <button type="button" class="cross-search-item" data-action="open-search-result" data-doc-id="${result.docId}">
                        <span class="cross-search-title">${escapeHtml(result.docName)} | ${result.count}</span>
                        <small>${escapeHtml(result.snippet || t("search.filenameMatch"))}</small>
                      </button>
                    </li>
                  `,
                    )
                    .join("")}
                </ul>
              </section>
            `
                : ""
            }
          </aside>

          <main class="reader">
            <nav class="tabs">
              ${state.docs
                .map(
                  (doc) => `
                    <button type="button" class="tab ${doc.id === state.activeId ? "active" : ""}" data-action="select-doc" data-doc-id="${doc.id}">
                      ${escapeHtml(doc.file.name)}
                    </button>
                  `,
                )
                .join("")}
            </nav>
            <section class="reader-head">
              <div class="reader-head-top">
                ${
                  activeDoc
                    ? `
                  <div>
                    <h2>${escapeHtml(activeDoc.file.name)}</h2>
                    <p>${humanKind(activeDoc.file, t)} | ${formatBytes(activeDoc.file.size)} | .${escapeHtml(getFileExtension(activeDoc.file.name) || t("reader.extensionUnknown"))}</p>
                  </div>
                `
                    : ""
                }
              </div>

              <section class="search-bar">
                <input type="search" value="${escapeHtml(state.searchQuery)}" placeholder="${t("search.placeholder")}" data-action="search-query" />
                <button type="button" data-action="search-prev" class="ghost-btn">${t("action.prev")}</button>
                <button type="button" data-action="search-next" class="ghost-btn">${t("action.next")}</button>
                <button type="button" data-action="bookmark-add" class="ghost-btn">${t("action.addBookmark")}</button>
                <span class="search-count" data-role="search-count">${t("search.typePrompt")}</span>
              </section>

              <section class="reader-controls">
                <span class="scale-label">${t("reader.scaleLabel")}</span>
                <div class="reading-scale-controls" role="group" aria-label="${t("reader.scaleLabel")}">
                  ${READING_SCALES.map(
                    (scale) => `
                      <button
                        type="button"
                        class="scale-chip ${state.readingScale === scale ? "active" : ""}"
                        data-action="set-reading-scale"
                        data-scale="${scale}"
                        aria-pressed="${state.readingScale === scale ? "true" : "false"}"
                      >${
                        scale === "small"
                          ? t("reader.scaleSmall")
                          : scale === "large"
                            ? t("reader.scaleLarge")
                            : t("reader.scaleMedium")
                      }</button>
                    `,
                  ).join("")}
                </div>
              </section>

              ${
                activeBookmarks.length
                  ? `
                <section class="bookmark-panel">
                  <h3>${t("bookmark.title")}</h3>
                  <ul class="bookmark-list">
                    ${activeBookmarks
                      .map(
                        (bookmark) => `
                      <li>
                        <button type="button" class="bookmark-jump" data-action="bookmark-jump" data-bookmark-id="${bookmark.id}">${escapeHtml(bookmark.label)}</button>
                        <button type="button" class="bookmark-delete" data-action="bookmark-delete" data-bookmark-id="${bookmark.id}" aria-label="${t("action.deleteBookmark")}">x</button>
                      </li>
                    `,
                      )
                      .join("")}
                  </ul>
                </section>
              `
                  : ""
              }
            </section>
            <section class="reader-body">
              ${activeDoc ? renderActiveDocument(activeDoc) : renderEmpty()}
            </section>
          </main>
        </section>
      </div>
    `;

    const fileInput = readFileInput();
    if (fileInput) {
      fileInput.onchange = (event) => {
        const targetInput = event.target as HTMLInputElement;
        openFiles(targetInput.files);
        targetInput.value = "";
      };
    }

    target.querySelectorAll<HTMLElement>("[data-action='open-picker']").forEach((button) => {
      button.onclick = () => {
        if (desktopBridgeReady) {
          void openFilesFromDesktopPicker();
          return;
        }
        readFileInput()?.click();
      };
    });

    target.querySelectorAll<HTMLElement>("[data-action='load-template']").forEach((button) => {
      button.onclick = () => {
        if (state.templateLoading) {
          return;
        }
        const templateFile = button.dataset.templateFile;
        if (templateFile) {
          void loadTemplateBatch([templateFile]);
        }
      };
    });

    target.querySelectorAll<HTMLElement>("[data-action='load-template-pack']").forEach((button) => {
      button.onclick = () => {
        if (state.templateLoading) {
          return;
        }
        void loadTemplateBatch(TEMPLATE_PREVIEW_CATALOG.map((entry) => entry.fileName));
      };
    });

    target.querySelectorAll<HTMLElement>("[data-action='focus-toggle']").forEach((button) => {
      button.onclick = () => {
        toggleFocusReading();
      };
    });

    target.querySelectorAll<HTMLElement>("[data-action='story-toggle']").forEach((button) => {
      button.onclick = () => {
        toggleStoryStrip();
      };
    });

    target.querySelectorAll<HTMLElement>("[data-action='select-doc']").forEach((button) => {
      button.onclick = () => {
        const id = button.dataset.docId;
        if (id) {
          selectDoc(id);
        }
      };
    });

    target.querySelectorAll<HTMLElement>("[data-action='close-doc']").forEach((button) => {
      button.onclick = () => {
        const id = button.dataset.docId;
        if (id) {
          closeDoc(id);
        }
      };
    });

    target.querySelectorAll<HTMLElement>("[data-action='recent-doc']").forEach((button) => {
      button.onclick = () => {
        const id = button.dataset.docId;
        const signature = button.dataset.recentSignature;
        if (id) {
          selectDoc(id);
          return;
        }

        if (signature) {
          void reopenRecentBySignature(signature);
        }
      };
    });

    target.querySelectorAll<HTMLElement>("[data-action='open-search-result']").forEach((button) => {
      button.onclick = () => {
        const id = button.dataset.docId;
        if (id) {
          selectDoc(id);
        }
      };
    });

    const searchInput = target.querySelector<HTMLInputElement>("[data-action='search-query']");
    if (searchInput) {
      searchInput.oninput = () => {
        setSearchQuery(searchInput.value);
      };
    }

    target.querySelectorAll<HTMLElement>("[data-action='search-prev']").forEach((button) => {
      button.onclick = () => {
        shiftSearchHit(-1);
      };
    });

    target.querySelectorAll<HTMLElement>("[data-action='search-next']").forEach((button) => {
      button.onclick = () => {
        shiftSearchHit(1);
      };
    });

    target.querySelectorAll<HTMLElement>("[data-action='ebook-prev']").forEach((button) => {
      button.onclick = () => {
        shiftEbookSpread(-1);
      };
    });

    target.querySelectorAll<HTMLElement>("[data-action='ebook-next']").forEach((button) => {
      button.onclick = () => {
        shiftEbookSpread(1);
      };
    });

    target.querySelectorAll<HTMLElement>("[data-action='set-reading-scale']").forEach((button) => {
      button.onclick = () => {
        const next = button.dataset.scale;
        if (isReadingScale(next)) {
          setReadingScalePreset(next);
        }
      };
    });

    target.querySelectorAll<HTMLElement>("[data-action='bookmark-add']").forEach((button) => {
      button.onclick = () => {
        addBookmarkFromSearch();
      };
    });

    target.querySelectorAll<HTMLElement>("[data-action='bookmark-jump']").forEach((button) => {
      button.onclick = () => {
        const id = button.dataset.bookmarkId;
        if (id) {
          jumpToBookmark(id);
        }
      };
    });

    target.querySelectorAll<HTMLElement>("[data-action='bookmark-delete']").forEach((button) => {
      button.onclick = () => {
        const id = button.dataset.bookmarkId;
        if (id) {
          deleteBookmarkById(id);
        }
      };
    });

    const dropZone = target.querySelector<HTMLElement>("[data-role='drop-zone']");
    if (dropZone) {
      dropZone.ondragenter = (event) => {
        event.preventDefault();
        state.dragActive = true;
        render();
      };

      dropZone.ondragover = (event) => {
        event.preventDefault();
      };

      dropZone.ondragleave = (event) => {
        event.preventDefault();
        const element = event.currentTarget as HTMLElement;
        const related = event.relatedTarget as Node | null;
        if (!related || !element.contains(related)) {
          clearDrag();
        }
      };

      dropZone.ondrop = (event) => {
        event.preventDefault();
        clearDrag();
        openFiles(event.dataTransfer?.files ?? null);
      };
    }

    const ebookViewport = getActiveEbookViewport();
    if (ebookViewport) {
      ebookViewport.onscroll = () => {
        syncEbookViewportUi(ebookViewport);
      };
      window.requestAnimationFrame(() => {
        restoreEbookViewport(ebookViewport);
      });
    }

    decorateSearchHits();
  };

  window.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === "v") {
      event.preventDefault();
      toggleStoryStrip();
      return;
    }

    if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === "r") {
      event.preventDefault();
      toggleFocusReading();
      return;
    }

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "o") {
      event.preventDefault();
      readFileInput()?.click();
    }

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "f") {
      event.preventDefault();
      const searchInput = target.querySelector<HTMLInputElement>("[data-action='search-query']");
      searchInput?.focus();
      searchInput?.select();
    }

    if (!(event.ctrlKey || event.metaKey || event.altKey) && event.key === "ArrowLeft") {
      const active = document.activeElement;
      if (!(active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement)) {
        shiftEbookSpread(-1);
      }
    }

    if (!(event.ctrlKey || event.metaKey || event.altKey) && event.key === "ArrowRight") {
      const active = document.activeElement;
      if (!(active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement)) {
        shiftEbookSpread(1);
      }
    }

    if (event.key === "Enter" && !event.shiftKey) {
      const active = document.activeElement;
      if (active && active instanceof HTMLInputElement && active.dataset.action === "search-query") {
        event.preventDefault();
        shiftSearchHit(1);
      }
    }
  });

  window.addEventListener("resize", () => {
    const viewport = getActiveEbookViewport();
    if (!viewport) {
      return;
    }

    window.requestAnimationFrame(() => {
      restoreEbookViewport(viewport);
    });
  });

  render();
}

