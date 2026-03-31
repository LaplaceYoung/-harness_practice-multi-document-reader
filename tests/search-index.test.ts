import { describe, expect, it } from "vitest";
import {
  buildIndex,
  nextHit,
  prevHit,
  searchAll,
  searchInDoc,
  type SearchableDocument,
} from "../src/lib/search-index";

const docs: SearchableDocument[] = [
  {
    id: "a",
    title: "Alpha",
    text: "Reader Atelier supports JSON and TOML. JSON is fast.",
  },
  {
    id: "b",
    title: "Beta",
    text: "reader atelier supports yaml only once",
  },
  {
    id: "c",
    title: "Gamma",
    text: "A simple phrase lives here: multi document lightweight reader",
  },
];

describe("search index", () => {
  it("performs case-insensitive keyword search and orders by hit count then recency", () => {
    const index = buildIndex(docs);

    const hitCountSorted = searchAll(index, "json");
    expect(hitCountSorted[0].docId).toBe("a");
    expect(hitCountSorted[0].hitCount).toBe(2);

    const recencyTieBreak = searchAll(index, "reader");
    expect(recencyTieBreak).toHaveLength(3);

    // tie on hitCount: later input order should rank first
    expect(recencyTieBreak[0].docId).toBe("c");
    expect(recencyTieBreak[1].docId).toBe("b");
    expect(recencyTieBreak[2].docId).toBe("a");
  });

  it("supports simple quoted phrase search", () => {
    const index = buildIndex(docs);
    const results = searchAll(index, '"multi document lightweight reader"');

    expect(results).toHaveLength(1);
    expect(results[0].docId).toBe("c");
    expect(results[0].hits[0].match.toLowerCase()).toBe("multi document lightweight reader");
  });

  it("returns snippets with context window", () => {
    const index = buildIndex(docs);
    const result = searchInDoc(index, "a", "json", 8);

    expect(result).not.toBeNull();
    expect(result?.hits[0].snippet.toLowerCase()).toContain("json");
  });

  it("supports per-document search", () => {
    const index = buildIndex(docs);

    expect(searchInDoc(index, "b", "yaml")?.hitCount).toBe(1);
    expect(searchInDoc(index, "missing", "yaml")).toBeNull();
  });

  it("navigates hits with wrap-around", () => {
    const index = buildIndex(docs);
    const result = searchInDoc(index, "a", "json");

    expect(result).not.toBeNull();
    if (!result) {
      return;
    }

    const first = nextHit(result, -1);
    const second = nextHit(result, 0);
    const backToSecond = prevHit(result, 0);

    expect(first?.start).toBe(result.hits[0].start);
    expect(second?.start).toBe(result.hits[1].start);
    expect(backToSecond?.start).toBe(result.hits[result.hits.length - 1].start);
  });
});
