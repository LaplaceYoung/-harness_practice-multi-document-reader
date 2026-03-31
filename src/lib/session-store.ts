export const SESSION_STORAGE_KEY = "reader-atelier.session.v1";

export type SessionDocMeta = {
  id: string;
  name: string;
  size: number;
  lastModified: number;
  lastViewedAt: number;
};

export type SessionBookmark = {
  id: string;
  label: string;
  excerpt: string;
  createdAt: number;
};

export type ReaderSession = {
  version: 1;
  updatedAt: number;
  activeId: string | null;
  openDocs: SessionDocMeta[];
  recentDocs: SessionDocMeta[];
  bookmarks: Record<string, SessionBookmark[]>;
};

export type SaveSessionOptions = {
  storage?: Storage | null;
  key?: string;
};

export type BookmarkInput = {
  id?: string;
  label: string;
  excerpt?: string;
  createdAt?: number;
};

function now(): number {
  return Date.now();
}

function toSafeString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function toSafeNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function normalizeDocMeta(value: unknown): SessionDocMeta | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const candidate = value as Record<string, unknown>;
  const id = toSafeString(candidate.id).trim();
  const name = toSafeString(candidate.name).trim();
  if (!id || !name) {
    return null;
  }

  return {
    id,
    name,
    size: Math.max(0, toSafeNumber(candidate.size, 0)),
    lastModified: Math.max(0, toSafeNumber(candidate.lastModified, 0)),
    lastViewedAt: Math.max(0, toSafeNumber(candidate.lastViewedAt, 0)),
  };
}

function normalizeBookmark(value: unknown): SessionBookmark | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const candidate = value as Record<string, unknown>;
  const id = toSafeString(candidate.id).trim();
  const label = toSafeString(candidate.label).trim();
  if (!id || !label) {
    return null;
  }

  return {
    id,
    label,
    excerpt: toSafeString(candidate.excerpt),
    createdAt: Math.max(0, toSafeNumber(candidate.createdAt, 0)),
  };
}

function normalizeBookmarks(value: unknown): Record<string, SessionBookmark[]> {
  if (!value || typeof value !== "object") {
    return {};
  }

  const source = value as Record<string, unknown>;
  const out: Record<string, SessionBookmark[]> = {};

  for (const [docId, rawItems] of Object.entries(source)) {
    if (!docId.trim() || !Array.isArray(rawItems)) {
      continue;
    }

    const list = rawItems.map((item) => normalizeBookmark(item)).filter((item): item is SessionBookmark => Boolean(item));
    if (list.length) {
      out[docId] = list;
    }
  }

  return out;
}

function uniqueDocMeta(items: SessionDocMeta[]): SessionDocMeta[] {
  const map = new Map<string, SessionDocMeta>();
  for (const item of items) {
    map.set(item.id, item);
  }
  return Array.from(map.values());
}

export function createEmptySession(): ReaderSession {
  return {
    version: 1,
    updatedAt: now(),
    activeId: null,
    openDocs: [],
    recentDocs: [],
    bookmarks: {},
  };
}

export function sanitizeSession(value: unknown): ReaderSession {
  if (!value || typeof value !== "object") {
    return createEmptySession();
  }

  const source = value as Record<string, unknown>;
  const openDocs = Array.isArray(source.openDocs)
    ? source.openDocs.map((item) => normalizeDocMeta(item)).filter((item): item is SessionDocMeta => Boolean(item))
    : [];

  const recentDocs = Array.isArray(source.recentDocs)
    ? source.recentDocs.map((item) => normalizeDocMeta(item)).filter((item): item is SessionDocMeta => Boolean(item))
    : [];

  const activeId = toSafeString(source.activeId).trim() || null;

  return {
    version: 1,
    updatedAt: Math.max(0, toSafeNumber(source.updatedAt, now())),
    activeId,
    openDocs: uniqueDocMeta(openDocs),
    recentDocs: uniqueDocMeta(recentDocs),
    bookmarks: normalizeBookmarks(source.bookmarks),
  };
}

function getStorage(input?: Storage | null): Storage | null {
  if (input) {
    return input;
  }

  try {
    if (typeof localStorage !== "undefined") {
      return localStorage;
    }
  } catch {
    return null;
  }

  return null;
}

export function loadSession(options: SaveSessionOptions = {}): ReaderSession {
  const storage = getStorage(options.storage ?? null);
  if (!storage) {
    return createEmptySession();
  }

  const key = options.key ?? SESSION_STORAGE_KEY;
  try {
    const raw = storage.getItem(key);
    if (!raw) {
      return createEmptySession();
    }

    const parsed: unknown = JSON.parse(raw);
    return sanitizeSession(parsed);
  } catch {
    return createEmptySession();
  }
}

export function saveSession(session: ReaderSession, options: SaveSessionOptions = {}): ReaderSession {
  const safeSession = sanitizeSession({ ...session, updatedAt: now() });
  const storage = getStorage(options.storage ?? null);
  if (!storage) {
    return safeSession;
  }

  const key = options.key ?? SESSION_STORAGE_KEY;
  try {
    storage.setItem(key, JSON.stringify(safeSession));
  } catch {
    return safeSession;
  }

  return safeSession;
}

export function clearSession(options: SaveSessionOptions = {}): void {
  const storage = getStorage(options.storage ?? null);
  if (!storage) {
    return;
  }

  const key = options.key ?? SESSION_STORAGE_KEY;
  try {
    storage.removeItem(key);
  } catch {
    // no-op
  }
}

function cloneBookmarks(input: Record<string, SessionBookmark[]>): Record<string, SessionBookmark[]> {
  const out: Record<string, SessionBookmark[]> = {};
  for (const [docId, entries] of Object.entries(input)) {
    out[docId] = entries.map((entry) => ({ ...entry }));
  }
  return out;
}

export function addBookmark(
  docId: string,
  bookmark: BookmarkInput,
  options: SaveSessionOptions = {},
): ReaderSession {
  const safeDocId = docId.trim();
  if (!safeDocId || !bookmark.label.trim()) {
    return loadSession(options);
  }

  const current = loadSession(options);
  const bookmarks = cloneBookmarks(current.bookmarks);
  const next: SessionBookmark = {
    id: bookmark.id?.trim() || `${safeDocId}-${Math.random().toString(36).slice(2)}`,
    label: bookmark.label.trim(),
    excerpt: (bookmark.excerpt ?? "").trim(),
    createdAt: Math.max(0, bookmark.createdAt ?? now()),
  };

  const existing = bookmarks[safeDocId] ?? [];
  const withoutSame = existing.filter((item) => item.id !== next.id);
  bookmarks[safeDocId] = [next, ...withoutSame];

  return saveSession({ ...current, bookmarks }, options);
}

export function removeBookmark(
  docId: string,
  bookmarkId: string,
  options: SaveSessionOptions = {},
): ReaderSession {
  const safeDocId = docId.trim();
  const safeBookmarkId = bookmarkId.trim();
  if (!safeDocId || !safeBookmarkId) {
    return loadSession(options);
  }

  const current = loadSession(options);
  if (!current.bookmarks[safeDocId]?.length) {
    return current;
  }

  const bookmarks = cloneBookmarks(current.bookmarks);
  bookmarks[safeDocId] = bookmarks[safeDocId].filter((item) => item.id !== safeBookmarkId);
  if (!bookmarks[safeDocId].length) {
    delete bookmarks[safeDocId];
  }

  return saveSession({ ...current, bookmarks }, options);
}

export function listBookmarks(docId: string, options: SaveSessionOptions = {}): SessionBookmark[] {
  const safeDocId = docId.trim();
  if (!safeDocId) {
    return [];
  }

  const current = loadSession(options);
  return (current.bookmarks[safeDocId] ?? []).map((entry) => ({ ...entry }));
}
