import { describe, expect, it } from "vitest";
import { ParserRegistry, type ParserContext } from "../src/lib/parser-registry";

describe("ParserRegistry", () => {
  it("dispatches registered parser by kind", async () => {
    const registry = new ParserRegistry<string>();
    registry.register("pdf", async ({ file }) => `pdf:${file.name}`);

    const context: ParserContext = {
      file: new File(["demo"], "demo.pdf", { type: "application/pdf" }),
      kind: "pdf",
      structuredFormat: null,
    };

    const result = await registry.dispatch(context, async () => "fallback");
    expect(result).toBe("pdf:demo.pdf");
  });

  it("uses fallback when kind has no handler", async () => {
    const registry = new ParserRegistry<string>();

    const context: ParserContext = {
      file: new File(["raw"], "raw.bin", { type: "application/octet-stream" }),
      kind: "binary",
      structuredFormat: null,
    };

    const result = await registry.dispatch(context, async ({ file }) => `fallback:${file.name}`);
    expect(result).toBe("fallback:raw.bin");
  });
});
