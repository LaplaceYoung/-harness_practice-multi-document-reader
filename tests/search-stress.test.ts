import { describe, expect, it } from "vitest";
import { buildIndex, searchAll, type SearchableDocument } from "../src/lib/search-index";

const DOC_COUNT = 24;
const REPEAT_QUERIES = 80;

function makeStressDocs(): SearchableDocument[] {
  const docs: SearchableDocument[] = [];

  for (let index = 0; index < DOC_COUNT; index += 1) {
    const hitCount = (index % 5) + 1;
    const hits = Array.from({ length: hitCount }, () => "nebula").join(" ");

    docs.push({
      id: `doc-${index}`,
      title: `Doc ${index}`,
      text: `Reader Atelier baseline ${index}. ${hits}. Structured formats JSON TOML YAML.`,
    });
  }

  return docs;
}

describe("search stress", () => {
  it("returns deterministic ranking for 20+ documents", () => {
    const docs = makeStressDocs();
    const index = buildIndex(docs);
    const results = searchAll(index, "nebula");

    expect(results).toHaveLength(DOC_COUNT);
    expect(results[0].docId).toBe("doc-19");
    expect(results[0].hitCount).toBe(5);
    expect(results[results.length - 1].docId).toBe("doc-0");
    expect(results[results.length - 1].hitCount).toBe(1);
  });

  it("keeps repeated 20+ doc searches within a conservative latency budget", () => {
    const docs = makeStressDocs();
    const index = buildIndex(docs);
    const expectedHitsPerRun = docs.reduce((sum, _, idx) => sum + ((idx % 5) + 1), 0);

    const started = performance.now();
    let totalHits = 0;

    for (let round = 0; round < REPEAT_QUERIES; round += 1) {
      const result = searchAll(index, "nebula");
      totalHits += result.reduce((sum, entry) => sum + entry.hitCount, 0);
    }

    const elapsedMs = performance.now() - started;

    // Conservative threshold to avoid environment-specific flakes while still catching major regressions.
    expect(elapsedMs).toBeLessThan(1500);
    expect(totalHits).toBe(expectedHitsPerRun * REPEAT_QUERIES);
  });
});
