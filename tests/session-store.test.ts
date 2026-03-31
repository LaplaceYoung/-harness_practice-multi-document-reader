import { describe, expect, it } from "vitest";
import {
  addBookmark,
  clearSession,
  listBookmarks,
  loadSession,
  removeBookmark,
  saveSession,
  type ReaderSession,
} from "../src/lib/session-store";

class MemoryStorage implements Storage {
  private data = new Map<string, string>();

  get length(): number {
    return this.data.size;
  }

  clear(): void {
    this.data.clear();
  }

  getItem(key: string): string | null {
    return this.data.has(key) ? this.data.get(key) ?? null : null;
  }

  key(index: number): string | null {
    return Array.from(this.data.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.data.delete(key);
  }

  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
}

const key = "session-store-test";

function seedSession(): ReaderSession {
  return {
    version: 1,
    updatedAt: 1,
    activeId: "doc-1",
    openDocs: [
      {
        id: "doc-1",
        name: "alpha.md",
        size: 32,
        lastModified: 100,
        lastViewedAt: 200,
      },
    ],
    recentDocs: [
      {
        id: "doc-1",
        name: "alpha.md",
        size: 32,
        lastModified: 100,
        lastViewedAt: 200,
      },
    ],
    bookmarks: {},
  };
}

function expectEmptySession(session: ReaderSession): void {
  expect(session).toMatchObject({
    version: 1,
    activeId: null,
    openDocs: [],
    recentDocs: [],
    bookmarks: {},
  });
  expect(typeof session.updatedAt).toBe("number");
}

describe("session-store", () => {
  it("loads default session when storage missing or invalid", () => {
    const storage = new MemoryStorage();

    expectEmptySession(loadSession({ storage, key }));

    storage.setItem(key, "{bad-json");
    expectEmptySession(loadSession({ storage, key }));
  });

  it("sanitizes malformed payloads instead of throwing", () => {
    const storage = new MemoryStorage();
    storage.setItem(
      key,
      JSON.stringify({
        activeId: 9,
        openDocs: [{ id: "doc-a", name: "a.md", size: "bad", lastModified: 2, lastViewedAt: 3 }],
        recentDocs: [{ id: "", name: "missing-id" }],
        bookmarks: {
          "": [{ id: "b1", label: "bad" }],
          "doc-a": [{ id: "b2", label: 3 }],
        },
      }),
    );

    const loaded = loadSession({ storage, key });
    expect(loaded.activeId).toBeNull();
    expect(loaded.openDocs).toHaveLength(1);
    expect(loaded.openDocs[0].size).toBe(0);
    expect(loaded.recentDocs).toHaveLength(0);
    expect(loaded.bookmarks).toEqual({});
  });

  it("saves and clears session safely", () => {
    const storage = new MemoryStorage();
    const saved = saveSession(seedSession(), { storage, key });

    expect(saved.activeId).toBe("doc-1");
    expect(loadSession({ storage, key }).activeId).toBe("doc-1");

    clearSession({ storage, key });
    expectEmptySession(loadSession({ storage, key }));
  });

  it("adds, lists, and removes bookmarks", () => {
    const storage = new MemoryStorage();
    saveSession(seedSession(), { storage, key });

    addBookmark(
      "doc-1",
      {
        id: "mk-1",
        label: "Intro",
        excerpt: "alpha",
        createdAt: 1000,
      },
      { storage, key },
    );

    addBookmark(
      "doc-1",
      {
        id: "mk-2",
        label: "Config",
      },
      { storage, key },
    );

    const list = listBookmarks("doc-1", { storage, key });
    expect(list).toHaveLength(2);
    expect(list[0].id).toBe("mk-2");

    removeBookmark("doc-1", "mk-1", { storage, key });
    const after = listBookmarks("doc-1", { storage, key });
    expect(after).toHaveLength(1);
    expect(after[0].id).toBe("mk-2");
  });

  it("handles invalid bookmark operations without throwing", () => {
    const storage = new MemoryStorage();
    saveSession(seedSession(), { storage, key });

    const unchangedA = addBookmark("", { label: "x" }, { storage, key });
    const unchangedB = removeBookmark("doc-1", "", { storage, key });

    expect(unchangedA.activeId).toBe("doc-1");
    expect(unchangedB.activeId).toBe("doc-1");
    expect(listBookmarks("", { storage, key })).toEqual([]);
  });
});
