import { describe, expect, it } from "vitest";
import {
  MAX_QUERY_SCOPED_CURSOR_KEYS,
  buildSearchCursorKey,
  buildSearchCursorScopeKey,
  buildSearchIndexFromHtml,
  computeDocSearchMatches,
  emptySessionSkeleton,
  enforceQueryScopedCursorCap,
  getBookmarkGroupEntries,
  getSearchCursorIndex,
  migrateLegacyBookmarkGroups,
  migrateLegacySearchCursor,
  removeBookmark,
  resolveSearchCursorIndex,
  safeParseSessionSkeleton,
  saveBookmark,
  upsertSearchCursorIndex,
  updateRecentFiles,
  type BookmarkEntry,
  type RecentFileEntry,
} from "../src/lib/session";

describe("safeParseSessionSkeleton", () => {
  it("returns fallback skeleton for malformed payload", () => {
    const parsed = safeParseSessionSkeleton("not-json");
    expect(parsed.activeDocName).toBeNull();
    expect(parsed.recentFiles).toEqual([]);
    expect(parsed.bookmarksByDoc).toEqual({});
    expect(parsed.searchCursorByDoc).toEqual({});
  });

  it("normalizes valid payload", () => {
    const parsed = safeParseSessionSkeleton(
      JSON.stringify({
        activeDocName: "a.md",
        searchQuery: "api",
        recentFiles: [{
          signature: "a.md|12|1",
          name: "a.md",
          size: 12,
          lastModified: 1,
          mimeType: "text/markdown",
          openedAt: 10,
        }],
        bookmarksByDoc: {
          "a.md": [{
            id: "b1",
            docName: "a.md",
            label: "api",
            query: "api",
            hitIndex: 0,
            createdAt: 11,
          }],
        },
        searchCursorByDoc: {
          "a.md": 3,
          "b.md": "4",
          "  ": 8,
          "c.md": -6,
        },
      }),
    );

    expect(parsed.activeDocName).toBe("a.md");
    expect(parsed.searchQuery).toBe("api");
    expect(parsed.recentFiles).toHaveLength(1);
    expect(parsed.bookmarksByDoc["a.md"]).toHaveLength(1);
    expect(parsed.searchCursorByDoc).toEqual({
      "a.md": 3,
      "b.md": 4,
      "c.md": 0,
    });
  });
});

describe("updateRecentFiles", () => {
  it("keeps most recent unique files and respects cap", () => {
    const oldEntries: RecentFileEntry[] = [
      {
        signature: "a.md|1|1",
        name: "a.md",
        size: 1,
        lastModified: 1,
        mimeType: "text/markdown",
        openedAt: 1,
      },
      {
        signature: "b.md|1|1",
        name: "b.md",
        size: 1,
        lastModified: 1,
        mimeType: "text/markdown",
        openedAt: 2,
      },
    ];

    const next = updateRecentFiles(
      oldEntries,
      [
        {
          signature: "a.md|1|1",
          name: "a.md",
          size: 1,
          lastModified: 1,
          mimeType: "text/markdown",
          openedAt: 9,
        },
        {
          signature: "c.md|1|1",
          name: "c.md",
          size: 1,
          lastModified: 1,
          mimeType: "text/markdown",
          openedAt: 8,
        },
      ],
      2,
    );

    expect(next.map((entry) => entry.name)).toEqual(["a.md", "c.md"]);
  });
});

describe("bookmark helpers", () => {
  it("adds and removes per-doc bookmarks", () => {
    const bookmarks: BookmarkEntry[] = [];
    const added = saveBookmark(bookmarks, {
      docName: "a.md",
      label: "Find API",
      query: "api",
      hitIndex: 2,
      createdAt: 10,
    });

    expect(added).toHaveLength(1);
    const afterRemove = removeBookmark(added, added[0].id);
    expect(afterRemove).toHaveLength(0);
  });
});

describe("search helpers", () => {
  it("creates text index from html and computes matches", () => {
    const index = buildSearchIndexFromHtml("<h1>Reader</h1><p>JSON and TOML support.</p>");
    expect(index).toContain("Reader");
    expect(index).toContain("JSON");

    const result = computeDocSearchMatches(index, "json");
    expect(result.count).toBe(1);
    expect(result.snippet.toLowerCase()).toContain("json");
  });

  it("returns empty for blank query", () => {
    const result = computeDocSearchMatches("abc", "   ");
    expect(result.count).toBe(0);
    expect(result.snippet).toBe("");
  });
});

describe("emptySessionSkeleton", () => {
  it("returns default empty state", () => {
    const session = emptySessionSkeleton();
    expect(session.activeDocName).toBeNull();
    expect(session.searchQuery).toBe("");
    expect(session.searchCursorByDoc).toEqual({});
  });
});

describe("resolveSearchCursorIndex", () => {
  it("clamps cursor into valid hit range", () => {
    expect(resolveSearchCursorIndex(undefined, 3)).toBe(0);
    expect(resolveSearchCursorIndex(-2, 3)).toBe(0);
    expect(resolveSearchCursorIndex(1.7, 3)).toBe(1);
    expect(resolveSearchCursorIndex(9, 3)).toBe(2);
  });

  it("returns zero when no hits are available", () => {
    expect(resolveSearchCursorIndex(5, 0)).toBe(0);
    expect(resolveSearchCursorIndex(2, -10)).toBe(0);
  });
});

describe("search cursor key helpers", () => {
  it("builds deterministic key from file identity", () => {
    const key = buildSearchCursorKey({
      name: "alpha.md",
      size: 120,
      lastModified: 33,
    });

    expect(key).toBe("alpha.md|120|33");
  });

  it("prefers signature key and falls back to legacy doc-name key", () => {
    const key = "alpha.md|120|33";
    expect(getSearchCursorIndex({ [key]: 3, "alpha.md": 7 }, key, "alpha.md")).toBe(3);
    expect(getSearchCursorIndex({ "alpha.md": 7 }, key, "alpha.md")).toBe(7);
    expect(getSearchCursorIndex({}, key, "alpha.md")).toBe(0);
  });

  it("migrates legacy key to signature key once", () => {
    const key = "alpha.md|120|33";
    const migrated = migrateLegacySearchCursor({ "alpha.md": 4 }, key, "alpha.md");
    expect(migrated).toEqual({ [key]: 4 });

    const unchanged = migrateLegacySearchCursor(migrated, key, "alpha.md");
    expect(unchanged).toEqual({ [key]: 4 });
  });

  it("normalizes query-scoped cursor key", () => {
    const key = "alpha.md|120|33";
    expect(buildSearchCursorScopeKey(key, "  Nebula  ")).toBe("alpha.md|120|33::q:nebula");
    expect(buildSearchCursorScopeKey(key, "   ")).toBe("alpha.md|120|33");
  });

  it("resolves query-scoped index before base key", () => {
    const key = "alpha.md|120|33";
    const scoped = buildSearchCursorScopeKey(key, "nebula");
    expect(getSearchCursorIndex({ [key]: 1, [scoped]: 4 }, key, "alpha.md", "nebula")).toBe(4);
    expect(getSearchCursorIndex({ [key]: 2 }, key, "alpha.md", "nebula")).toBe(2);
  });

  it("evicts oldest query-scoped keys while retaining base key", () => {
    const key = "alpha.md|120|33";
    const base: Record<string, number> = { [key]: 0 };
    let next: Record<string, number> = { ...base };

    for (let idx = 0; idx < 5; idx += 1) {
      next = upsertSearchCursorIndex(next, buildSearchCursorScopeKey(key, `q${idx}`), idx, 2);
    }

    expect(next[key]).toBe(0);
    expect(next[buildSearchCursorScopeKey(key, "q0")]).toBeUndefined();
    expect(next[buildSearchCursorScopeKey(key, "q1")]).toBeUndefined();
    expect(next[buildSearchCursorScopeKey(key, "q3")]).toBe(3);
    expect(next[buildSearchCursorScopeKey(key, "q4")]).toBe(4);
  });

  it("refreshes recency when scoped key is updated", () => {
    const key = "alpha.md|120|33";
    const q0 = buildSearchCursorScopeKey(key, "q0");
    const q1 = buildSearchCursorScopeKey(key, "q1");
    const q2 = buildSearchCursorScopeKey(key, "q2");

    let next = upsertSearchCursorIndex({}, q0, 0, 2);
    next = upsertSearchCursorIndex(next, q1, 1, 2);
    next = upsertSearchCursorIndex(next, q0, 9, 2);
    next = upsertSearchCursorIndex(next, q2, 2, 2);

    expect(next[q0]).toBe(9);
    expect(next[q1]).toBeUndefined();
    expect(next[q2]).toBe(2);
  });

  it("enforces cap in restore path helper", () => {
    const key = "alpha.md|120|33";
    const input = {
      [key]: 0,
      [buildSearchCursorScopeKey(key, "q0")]: 0,
      [buildSearchCursorScopeKey(key, "q1")]: 1,
      [buildSearchCursorScopeKey(key, "q2")]: 2,
    };
    const capped = enforceQueryScopedCursorCap(input, 2);

    expect(capped[key]).toBe(0);
    expect(capped[buildSearchCursorScopeKey(key, "q0")]).toBeUndefined();
    expect(capped[buildSearchCursorScopeKey(key, "q1")]).toBe(1);
    expect(capped[buildSearchCursorScopeKey(key, "q2")]).toBe(2);
  });

  it("exports a sane default max scoped cursor limit", () => {
    expect(MAX_QUERY_SCOPED_CURSOR_KEYS).toBeGreaterThan(10);
  });
});

describe("bookmark group key helpers", () => {
  const signatureKey = "alpha.md|120|33";
  const legacyKey = "alpha.md";
  const sample: BookmarkEntry[] = [
    {
      id: "mk-1",
      docName: "alpha.md",
      label: "nebula #1",
      query: "nebula",
      hitIndex: 0,
      createdAt: 1,
    },
  ];

  it("prefers signature bookmark group and falls back to legacy group", () => {
    expect(getBookmarkGroupEntries({ [signatureKey]: sample, [legacyKey]: [] }, signatureKey, legacyKey)).toEqual(sample);
    expect(getBookmarkGroupEntries({ [legacyKey]: sample }, signatureKey, legacyKey)).toEqual(sample);
    expect(getBookmarkGroupEntries({}, signatureKey, legacyKey)).toEqual([]);
  });

  it("migrates legacy bookmark group to signature key once", () => {
    const migrated = migrateLegacyBookmarkGroups({ [legacyKey]: sample }, signatureKey, legacyKey);
    expect(migrated).toEqual({ [signatureKey]: sample });

    const unchanged = migrateLegacyBookmarkGroups(migrated, signatureKey, legacyKey);
    expect(unchanged).toEqual({ [signatureKey]: sample });
  });
});
