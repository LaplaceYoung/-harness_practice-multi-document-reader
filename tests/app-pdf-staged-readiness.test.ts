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

describe("pdf embed + ebook mode readiness", () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    window.localStorage.clear();
    parseDocumentMock.mockReset();
  });

  it("renders pdf using embed mode without staged parse options", async () => {
    parseDocumentMock.mockResolvedValue({
      mode: "embed",
      embedUrl: "blob:pdf-view",
      embedMimeType: "application/pdf",
      notes: ["Ebook mode: direct PDF display"],
      kind: "pdf",
    });

    const root = document.querySelector<HTMLElement>("#app");
    if (!root) {
      throw new Error("missing root");
    }

    mountReaderApp(root);

    const input = root.querySelector<HTMLInputElement>('[data-role="file-input"]');
    if (!input) {
      throw new Error("missing file input");
    }

    const file = new File(["%PDF-1.7"], "direct.pdf", { type: "application/pdf" });
    setInputFiles(input, [file]);
    input.dispatchEvent(new Event("change", { bubbles: true }));

    await vi.waitFor(() => {
      expect(parseDocumentMock).toHaveBeenCalledTimes(1);
    });

    expect(parseDocumentMock.mock.calls[0]?.[0]).toBe(file);
    expect(parseDocumentMock.mock.calls[0]?.[1]).toBeUndefined();

    await vi.waitFor(() => {
      const embed = root.querySelector<HTMLElement>(".viewer-embed");
      expect(embed).not.toBeNull();
    });
  });

  it("includes ebook suffixes in file input accept list", () => {
    parseDocumentMock.mockResolvedValue({
      mode: "html",
      html: '<article class="reader-prose"><p>demo</p></article>',
      notes: [],
      kind: "markdown",
    });

    const root = document.querySelector<HTMLElement>("#app");
    if (!root) {
      throw new Error("missing root");
    }

    mountReaderApp(root);

    const input = root.querySelector<HTMLInputElement>('[data-role="file-input"]');
    if (!input) {
      throw new Error("missing file input");
    }

    const accept = input.getAttribute("accept") || "";
    expect(accept).toContain(".epub");
    expect(accept).toContain(".mobi");
    expect(accept).toContain(".azw3");
    expect(accept).toContain(".fb2");
    expect(accept).toContain(".xps");
    expect(accept).toContain(".djvu");
    expect(accept).toContain(".djv");
    expect(accept).toContain(".cbz");
    expect(accept).toContain(".cbr");
  });

  it("renders ebook html with ebook class wrapper", async () => {
    parseDocumentMock.mockResolvedValue({
      mode: "html",
      html: '<article class="reader-prose reader-prose-ebook"><p>chapter one</p></article>',
      notes: ["Ebook mode: EPUB"],
      kind: "ebook",
    });

    const root = document.querySelector<HTMLElement>("#app");
    if (!root) {
      throw new Error("missing root");
    }

    mountReaderApp(root);

    const input = root.querySelector<HTMLInputElement>('[data-role="file-input"]');
    if (!input) {
      throw new Error("missing file input");
    }

    const file = new File(["epub bytes"], "book.epub", { type: "application/epub+zip" });
    setInputFiles(input, [file]);
    input.dispatchEvent(new Event("change", { bubbles: true }));

    await vi.waitFor(() => {
      const content = root.querySelector<HTMLElement>(".viewer-content.ebook-content");
      expect(content?.innerHTML ?? "").toContain("reader-prose-ebook");
    });
  });
});
