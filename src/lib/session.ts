export const SESSION_STORAGE_KEY = "reader-atelier/session-v3";

export type RecentFileEntry = {
  signature: string;
  name: string;
  path?: string;
  size: number;
  lastModified: number;
  mimeType: string;
  openedAt: number;
};

export type BookmarkEntry = {
  id: string;
  docName: string;
  label: string;
  query: string;
  hitIndex: number;
  createdAt: number;
};

export type SessionSkeleton = {
  activeDocName: string | null;
  searchQuery: string;
  recentFiles: RecentFileEntry[];
  bookmarksByDoc: Record<string, BookmarkEntry[]>;
  searchCursorByDoc: Record<string, number>;
};

export type SearchCursorIdentity = {
  name: string;
  size: number;
  lastModified: number;
};

export type SearchMatchSummary = {
  count: number;
  snippet: string;
};

const MAX_RECENT_FILES = 18;
export const MAX_QUERY_SCOPED_CURSOR_KEYS = 64;

function toInt(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return fallback;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function normalizeRecentFile(value: unknown): RecentFileEntry | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const obj = value as Record<string, unknown>;
  const signature = asString(obj.signature).trim();
  const name = asString(obj.name).trim();
  if (!signature || !name) {
    return null;
  }

  return {
    signature,
    name,
    path: asString(obj.path).trim() || undefined,
    size: toInt(obj.size),
    lastModified: toInt(obj.lastModified),
    mimeType: asString(obj.mimeType),
    openedAt: toInt(obj.openedAt),
  };
}

function normalizeBookmark(value: unknown): BookmarkEntry | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const obj = value as Record<string, unknown>;
  const id = asString(obj.id).trim();
  const docName = asString(obj.docName).trim();
  const query = asString(obj.query).trim();
  if (!id || !docName || !query) {
    return null;
  }

  const label = asString(obj.label).trim() || query;

  return {
    id,
    docName,
    label,
    query,
    hitIndex: Math.max(0, toInt(obj.hitIndex)),
    createdAt: toInt(obj.createdAt),
  };
}

export function emptySessionSkeleton(): SessionSkeleton {
  return {
    activeDocName: null,
    searchQuery: "",
    recentFiles: [],
    bookmarksByDoc: {},
    searchCursorByDoc: {},
  };
}

function normalizeSearchCursorByDoc(value: unknown): Record<string, number> {
  if (!value || typeof value !== "object") {
    return {};
  }

  const source = value as Record<string, unknown>;
  const out: Record<string, number> = {};

  for (const [docName, rawCursor] of Object.entries(source)) {
    const normalizedDocName = docName.trim();
    if (!normalizedDocName) {
      continue;
    }

    out[normalizedDocName] = Math.max(0, Math.trunc(toInt(rawCursor)));
  }

  return enforceQueryScopedCursorCap(out);
}

function normalizeCursorIndex(value: unknown): number {
  return Math.max(0, Math.trunc(toInt(value)));
}

export function buildSearchCursorKey(identity: SearchCursorIdentity): string {
  return `${asString(identity.name)}|${normalizeCursorIndex(identity.size)}|${normalizeCursorIndex(identity.lastModified)}`;
}

export function normalizeSearchCursorQuery(query: string): string {
  return asString(query).trim().toLocaleLowerCase();
}

export function buildSearchCursorScopeKey(signatureKey: string, query: string): string {
  const safeSignature = asString(signatureKey);
  const normalizedQuery = normalizeSearchCursorQuery(query);
  if (!normalizedQuery) {
    return safeSignature;
  }

  return `${safeSignature}::q:${normalizedQuery}`;
}

function isQueryScopedCursorKey(key: string): boolean {
  return key.includes("::q:");
}

export function enforceQueryScopedCursorCap(
  cursorByDoc: Record<string, number>,
  maxScopedKeys = MAX_QUERY_SCOPED_CURSOR_KEYS,
): Record<string, number> {
  const safeMax = Math.max(0, Math.trunc(maxScopedKeys));
  if (safeMax === 0) {
    const onlyBase: Record<string, number> = {};
    for (const [key, value] of Object.entries(cursorByDoc)) {
      if (!isQueryScopedCursorKey(key)) {
        onlyBase[key] = normalizeCursorIndex(value);
      }
    }
    return onlyBase;
  }

  const scopedKeys = Object.keys(cursorByDoc).filter((key) => isQueryScopedCursorKey(key));
  if (scopedKeys.length <= safeMax) {
    return cursorByDoc;
  }

  const overflow = scopedKeys.length - safeMax;
  const drop = new Set(scopedKeys.slice(0, overflow));
  const next: Record<string, number> = {};
  for (const [key, value] of Object.entries(cursorByDoc)) {
    if (drop.has(key)) {
      continue;
    }
    next[key] = normalizeCursorIndex(value);
  }

  return next;
}

export function upsertSearchCursorIndex(
  cursorByDoc: Record<string, number>,
  key: string,
  value: number,
  maxScopedKeys = MAX_QUERY_SCOPED_CURSOR_KEYS,
): Record<string, number> {
  const safeKey = asString(key).trim();
  if (!safeKey) {
    return cursorByDoc;
  }

  const next = { ...cursorByDoc };
  if (Object.prototype.hasOwnProperty.call(next, safeKey)) {
    delete next[safeKey];
  }
  next[safeKey] = normalizeCursorIndex(value);
  return enforceQueryScopedCursorCap(next, maxScopedKeys);
}

export function getSearchCursorIndex(
  cursorByDoc: Record<string, number>,
  signatureKey: string,
  legacyDocNameKey?: string,
  query = "",
): number {
  const safeSignature = asString(signatureKey);
  const scopedKey = buildSearchCursorScopeKey(safeSignature, query);
  if (scopedKey !== safeSignature && Object.prototype.hasOwnProperty.call(cursorByDoc, scopedKey)) {
    return normalizeCursorIndex(cursorByDoc[scopedKey]);
  }

  if (safeSignature && Object.prototype.hasOwnProperty.call(cursorByDoc, safeSignature)) {
    return normalizeCursorIndex(cursorByDoc[safeSignature]);
  }

  const safeLegacy = asString(legacyDocNameKey);
  const legacyScopedKey = buildSearchCursorScopeKey(safeLegacy, query);
  if (legacyScopedKey !== safeLegacy && Object.prototype.hasOwnProperty.call(cursorByDoc, legacyScopedKey)) {
    return normalizeCursorIndex(cursorByDoc[legacyScopedKey]);
  }

  if (safeLegacy && Object.prototype.hasOwnProperty.call(cursorByDoc, safeLegacy)) {
    return normalizeCursorIndex(cursorByDoc[safeLegacy]);
  }

  return 0;
}

export function migrateLegacySearchCursor(
  cursorByDoc: Record<string, number>,
  signatureKey: string,
  legacyDocNameKey?: string,
): Record<string, number> {
  const safeSignature = asString(signatureKey);
  const safeLegacy = asString(legacyDocNameKey);
  if (!safeSignature || !safeLegacy || safeSignature === safeLegacy) {
    return cursorByDoc;
  }

  if (
    Object.prototype.hasOwnProperty.call(cursorByDoc, safeSignature) ||
    !Object.prototype.hasOwnProperty.call(cursorByDoc, safeLegacy)
  ) {
    return cursorByDoc;
  }

  const next = {
    ...cursorByDoc,
    [safeSignature]: normalizeCursorIndex(cursorByDoc[safeLegacy]),
  };
  delete next[safeLegacy];
  return next;
}

export function getBookmarkGroupEntries(
  bookmarksByDoc: Record<string, BookmarkEntry[]>,
  signatureKey: string,
  legacyDocNameKey?: string,
): BookmarkEntry[] {
  const safeSignature = asString(signatureKey);
  if (safeSignature && Array.isArray(bookmarksByDoc[safeSignature])) {
    return bookmarksByDoc[safeSignature];
  }

  const safeLegacy = asString(legacyDocNameKey);
  if (safeLegacy && Array.isArray(bookmarksByDoc[safeLegacy])) {
    return bookmarksByDoc[safeLegacy];
  }

  return [];
}

export function migrateLegacyBookmarkGroups(
  bookmarksByDoc: Record<string, BookmarkEntry[]>,
  signatureKey: string,
  legacyDocNameKey?: string,
): Record<string, BookmarkEntry[]> {
  const safeSignature = asString(signatureKey);
  const safeLegacy = asString(legacyDocNameKey);
  if (!safeSignature || !safeLegacy || safeSignature === safeLegacy) {
    return bookmarksByDoc;
  }

  if (
    Object.prototype.hasOwnProperty.call(bookmarksByDoc, safeSignature) ||
    !Object.prototype.hasOwnProperty.call(bookmarksByDoc, safeLegacy)
  ) {
    return bookmarksByDoc;
  }

  const legacyEntries = bookmarksByDoc[safeLegacy];
  if (!Array.isArray(legacyEntries)) {
    return bookmarksByDoc;
  }

  const next = {
    ...bookmarksByDoc,
    [safeSignature]: legacyEntries,
  };
  delete next[safeLegacy];
  return next;
}

export function resolveSearchCursorIndex(storedIndex: number | undefined, hitCount: number): number {
  const safeHitCount = Number.isFinite(hitCount) ? Math.max(0, Math.trunc(hitCount)) : 0;
  if (safeHitCount <= 0) {
    return 0;
  }

  const safeStoredIndex =
    typeof storedIndex === "number" && Number.isFinite(storedIndex) ? Math.max(0, Math.trunc(storedIndex)) : 0;
  return Math.min(safeStoredIndex, safeHitCount - 1);
}

export function safeParseSessionSkeleton(raw: string | null): SessionSkeleton {
  if (!raw) {
    return emptySessionSkeleton();
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return emptySessionSkeleton();
  }

  if (!parsed || typeof parsed !== "object") {
    return emptySessionSkeleton();
  }

  const obj = parsed as Record<string, unknown>;
  const recentFiles = Array.isArray(obj.recentFiles)
    ? obj.recentFiles.map(normalizeRecentFile).filter((entry): entry is RecentFileEntry => Boolean(entry)).slice(0, MAX_RECENT_FILES)
    : [];

  const bookmarksByDoc: Record<string, BookmarkEntry[]> = {};
  if (obj.bookmarksByDoc && typeof obj.bookmarksByDoc === "object") {
    for (const [docName, bookmarks] of Object.entries(obj.bookmarksByDoc as Record<string, unknown>)) {
      if (!docName.trim() || !Array.isArray(bookmarks)) {
        continue;
      }

      const normalized = bookmarks
        .map(normalizeBookmark)
        .filter((entry): entry is BookmarkEntry => Boolean(entry))
        .slice(0, 30);

      if (normalized.length) {
        bookmarksByDoc[docName] = normalized;
      }
    }
  }

  return {
    activeDocName: asString(obj.activeDocName).trim() || null,
    searchQuery: asString(obj.searchQuery),
    recentFiles,
    bookmarksByDoc,
    searchCursorByDoc: normalizeSearchCursorByDoc(obj.searchCursorByDoc),
  };
}

export function updateRecentFiles(
  current: RecentFileEntry[],
  added: RecentFileEntry[],
  cap = MAX_RECENT_FILES,
): RecentFileEntry[] {
  const merged = [...added, ...current];
  const bySignature = new Map<string, RecentFileEntry>();

  for (const entry of merged) {
    const old = bySignature.get(entry.signature);
    if (!old || entry.openedAt >= old.openedAt) {
      bySignature.set(entry.signature, entry);
    }
  }

  return [...bySignature.values()]
    .sort((a, b) => b.openedAt - a.openedAt)
    .slice(0, cap);
}

export function saveBookmark(
  current: BookmarkEntry[],
  payload: Omit<BookmarkEntry, "id">,
): BookmarkEntry[] {
  const entry: BookmarkEntry = {
    ...payload,
    id: `${payload.docName}-${payload.query}-${payload.createdAt}-${Math.random().toString(36).slice(2, 8)}`,
  };

  return [entry, ...current].slice(0, 30);
}

export function removeBookmark(current: BookmarkEntry[], bookmarkId: string): BookmarkEntry[] {
  return current.filter((entry) => entry.id !== bookmarkId);
}

export function buildSearchIndexFromHtml(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegExp(raw: string): string {
  return raw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function computeDocSearchMatches(corpus: string, query: string): SearchMatchSummary {
  const normalizedQuery = query.trim();
  if (!normalizedQuery) {
    return { count: 0, snippet: "" };
  }

  const regex = new RegExp(escapeRegExp(normalizedQuery), "gi");
  const matches = [...corpus.matchAll(regex)];
  if (!matches.length) {
    return { count: 0, snippet: "" };
  }

  const first = matches[0];
  const start = Math.max(0, (first.index ?? 0) - 40);
  const end = Math.min(corpus.length, (first.index ?? 0) + normalizedQuery.length + 40);
  const snippet = corpus.slice(start, end).trim();

  return {
    count: matches.length,
    snippet,
  };
}

export function persistSession(storage: Storage, data: SessionSkeleton): void {
  storage.setItem(SESSION_STORAGE_KEY, JSON.stringify(data));
}

export function restoreSession(storage: Storage): SessionSkeleton {
  return safeParseSessionSkeleton(storage.getItem(SESSION_STORAGE_KEY));
}
