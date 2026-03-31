// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from "vitest";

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

function setInputFiles(input: HTMLInputElement, files: File[]): void {
  Object.defineProperty(input, "files", {
    configurable: true,
    value: files as unknown as FileList,
  });
}

describe("cross-doc search coverage", () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    window.localStorage.clear();
    parseDocumentMock.mockReset();
  });

  it("shows indexed x/y with filename-only docs and keeps result jump behavior", async () => {
    parseDocumentMock.mockResolvedValue({
      mode: "html",
      html: '<article class="reader-prose"><p>parsed content only</p></article>',
      notes: [],
      kind: "markdown",
    });

    const root = document.querySelector<HTMLElement>("#app");
    if (!root) {
      throw new Error("missing root");
    }

    mountReaderApp(root);

    const fileInput = root.querySelector<HTMLInputElement>('[data-role="file-input"]');
    if (!fileInput) {
      throw new Error("missing file input");
    }

    const parsedDoc = new File(["# alpha"], "target-alpha.md", { type: "text/markdown" });
    const pendingDoc = new File(["# beta"], "target-beta.md", { type: "text/markdown" });
    setInputFiles(fileInput, [parsedDoc, pendingDoc]);
    fileInput.dispatchEvent(new Event("change", { bubbles: true }));

    const searchInput = root.querySelector<HTMLInputElement>('[data-action="search-query"]');
    if (!searchInput) {
      throw new Error("missing search input");
    }

    searchInput.value = "target";
    searchInput.dispatchEvent(new Event("input", { bubbles: true }));

    await vi.waitFor(() => {
      const coverage = root.querySelector<HTMLElement>(".cross-search-coverage");
      expect(coverage?.textContent ?? "").toContain("Indexed 1/2");
      expect(coverage?.textContent ?? "").toContain("1 filename-only");
    });

    await vi.waitFor(() => {
      const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>(".cross-search-item"));
      expect(buttons).toHaveLength(2);
    });

    const targetButton = Array.from(root.querySelectorAll<HTMLButtonElement>(".cross-search-item")).find((button) =>
      button.textContent?.includes("target-beta.md"),
    );
    expect(targetButton).toBeTruthy();
    targetButton?.click();

    await vi.waitFor(() => {
      const activeTitle = root.querySelector<HTMLElement>(".reader-head h2");
      expect(activeTitle?.textContent ?? "").toContain("target-beta.md");
    });
  });
});
