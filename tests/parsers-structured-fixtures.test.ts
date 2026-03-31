import { describe, expect, it } from "vitest";
import { parseStructuredFixture } from "../src/parsers";

describe("parseStructuredFixture", () => {
  it("parses json fixture", async () => {
    const parsed = await parseStructuredFixture('{"name":"reader","cache":4}', "json") as Record<string, unknown>;
    expect(parsed.name).toBe("reader");
    expect(parsed.cache).toBe(4);
  });

  it("parses toml fixture", async () => {
    const parsed = await parseStructuredFixture('title = "Reader"\n[ui]\ncache = 4', "toml") as Record<string, unknown>;
    expect(parsed.title).toBe("Reader");
    expect((parsed.ui as Record<string, unknown>).cache).toBe(4);
  });

  it("parses yaml fixture", async () => {
    const parsed = await parseStructuredFixture('app:\n  name: Reader\n  mode: lightweight', "yaml") as Record<string, unknown>;
    expect((parsed.app as Record<string, unknown>).name).toBe("Reader");
  }, 15000);

  it("parses ini fixture", async () => {
    const parsed = await parseStructuredFixture('[network]\nport=5173\nhost=127.0.0.1', "ini") as Record<string, unknown>;
    expect((parsed.network as Record<string, unknown>).port).toBe("5173");
  });

  it("parses properties fixture", async () => {
    const parsed = await parseStructuredFixture('theme=warm\nfont=manrope', "properties") as Record<string, unknown>;
    expect(parsed.theme).toBe("warm");
    expect(parsed.font).toBe("manrope");
  });
});
