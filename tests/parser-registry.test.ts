import { describe, expect, it } from "vitest";
import { ParserRegistry } from "../src/lib/parser-registry";

describe("ParserRegistry", () => {
  it("resolves highest priority among matching routes", () => {
    const registry = new ParserRegistry<string>();
    registry.register({
      id: "text-fallback",
      parser: "text-parser",
      priority: 1,
      match: { kinds: ["text"] },
    });
    registry.register({
      id: "json-specialized",
      parser: "json-parser",
      priority: 10,
      match: { extensions: ["json"] },
    });

    const resolved = registry.resolve({
      fileName: "config.json",
      mimeType: "application/json",
      kind: "text",
    });

    expect(resolved?.id).toBe("json-specialized");
  });

  it("matches by mime prefix and includes", () => {
    const registry = new ParserRegistry<string>();
    registry.register({
      id: "image-prefix",
      parser: "image-parser",
      priority: 5,
      match: { mimePrefixes: ["image/"] },
    });
    registry.register({
      id: "word-mime",
      parser: "word-parser",
      priority: 6,
      match: { mimeIncludes: ["wordprocessingml"] },
    });

    const image = registry.resolve({
      fileName: "a.bin",
      mimeType: "image/png",
      kind: "binary",
    });
    const word = registry.resolve({
      fileName: "doc.unknown",
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      kind: "binary",
    });

    expect(image?.id).toBe("image-prefix");
    expect(word?.id).toBe("word-mime");
  });

  it("supports unregister and upsert by id", () => {
    const registry = new ParserRegistry<string>();
    registry.register({ id: "any", parser: "a", priority: 1 });
    registry.register({ id: "any", parser: "b", priority: 2 });

    expect(registry.list()[0]?.parser).toBe("b");

    registry.unregister("any");
    const resolved = registry.resolve({ fileName: "x.txt", mimeType: "text/plain", kind: "text" });

    expect(resolved).toBeNull();
  });

  it("returns null when no route matches", () => {
    const registry = new ParserRegistry<string>();
    registry.register({
      id: "yaml-only",
      parser: "yaml-parser",
      match: { extensions: ["yaml", "yml"] },
    });

    const resolved = registry.resolve({ fileName: "README.md", mimeType: "text/markdown", kind: "markdown" });

    expect(resolved).toBeNull();
  });

  it("treats empty match object as invalid constraint set", () => {
    const registry = new ParserRegistry<string>();
    registry.register({
      id: "broken",
      parser: "broken-parser",
      match: {},
    });

    const resolved = registry.resolve({ fileName: "x.txt", mimeType: "text/plain", kind: "text" });

    expect(resolved).toBeNull();
  });
});
