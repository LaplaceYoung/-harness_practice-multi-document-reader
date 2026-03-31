// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { parseDocumentMock } = vi.hoisted(() => ({
  parseDocumentMock: vi.fn(),
}));

vi.mock("../src/parsers", async () => {
  const actual = await vi.importActual<typeof import("../src/parsers")>("../src/parsers");
  return {
    ...actual,
    parseDocument: parseDocumentMock,
  };
});

import { mountReaderApp } from "../src/app";

describe("template loader panel", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    window.localStorage.clear();
    parseDocumentMock.mockReset();
    parseDocumentMock.mockResolvedValue({
      mode: "html",
      html: '<article class="reader-prose"><p>template loaded</p></article>',
      notes: ["template"],
      kind: "markdown",
    });
  });

  it("loads template file via fetch and opens it", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response("# Template markdown", {
        status: 200,
        headers: {
          "Content-Type": "text/markdown",
        },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const root = document.querySelector<HTMLElement>("#app");
    if (!root) {
      throw new Error("missing root");
    }

    mountReaderApp(root);

    const button = root.querySelector<HTMLButtonElement>("[data-action='load-template'][data-template-file='sample.md']");
    if (!button) {
      throw new Error("missing template button");
    }

    button.click();

    await vi.waitFor(() => {
      expect(fetchMock).toHaveBeenCalled();
    });

    await vi.waitFor(() => {
      expect(parseDocumentMock).toHaveBeenCalled();
    });

    const firstCallFile = parseDocumentMock.mock.calls[0]?.[0] as File;
    expect(firstCallFile.name).toBe("sample.md");

  });
});
