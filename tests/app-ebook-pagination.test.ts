// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from "vitest";

const { parseDocumentMock, bridgeAvailableMock, pickFilesMock, reopenRecentMock } = vi.hoisted(() => ({
  parseDocumentMock: vi.fn(),
  bridgeAvailableMock: vi.fn(),
  pickFilesMock: vi.fn(),
  reopenRecentMock: vi.fn(),
}));

vi.mock("../src/parsers", async () => {
  const actual = await vi.importActual<typeof import("../src/parsers")>("../src/parsers");
  return {
    ...actual,
    parseDocument: parseDocumentMock,
  };
});

vi.mock("../src/lib/desktop-bridge", () => ({
  isAvailable: bridgeAvailableMock,
  pickFiles: pickFilesMock,
  reopenRecent: reopenRecentMock,
}));

import { mountReaderApp } from "../src/app";

function setInputFiles(input: HTMLInputElement, files: File[]): void {
  Object.defineProperty(input, "files", {
    configurable: true,
    value: files as unknown as FileList,
  });
}

describe("ebook pagination", () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    window.localStorage.clear();
    parseDocumentMock.mockReset();
    bridgeAvailableMock.mockReset();
    pickFilesMock.mockReset();
    reopenRecentMock.mockReset();
    bridgeAvailableMock.mockReturnValue(false);
    parseDocumentMock.mockResolvedValue({
      mode: "html",
      html: '<article class="reader-prose reader-prose-ebook"><section class="ebook-chapter"><p>alpha</p></section><section class="ebook-chapter"><p>beta</p></section></article>',
      notes: ["Ebook mode: EPUB"],
      kind: "ebook",
    });
  });

  it("renders left-right page controls for ebook documents", async () => {
    const root = document.querySelector<HTMLElement>("#app");
    if (!root) {
      throw new Error("missing root");
    }

    mountReaderApp(root);

    const fileInput = root.querySelector<HTMLInputElement>('[data-role="file-input"]');
    if (!fileInput) {
      throw new Error("missing file input");
    }

    setInputFiles(fileInput, [new File(["ebook"], "sample.epub", { type: "application/epub+zip", lastModified: 11 })]);
    fileInput.dispatchEvent(new Event("change", { bubbles: true }));

    await vi.waitFor(() => {
      expect(root.querySelector("[data-action='ebook-next']")).not.toBeNull();
    });

    const viewport = root.querySelector<HTMLElement>("[data-role='ebook-viewport']");
    if (!viewport) {
      throw new Error("missing ebook viewport");
    }

    Object.defineProperty(viewport, "clientWidth", {
      configurable: true,
      value: 420,
    });
    Object.defineProperty(viewport, "scrollWidth", {
      configurable: true,
      value: 1260,
    });
    Object.defineProperty(viewport, "scrollLeft", {
      configurable: true,
      writable: true,
      value: 0,
    });

    const scrollToMock = vi.fn((options: { left?: number }) => {
      viewport.scrollLeft = options.left ?? 0;
    });
    Object.defineProperty(viewport, "scrollTo", {
      configurable: true,
      value: scrollToMock,
    });

    const nextButton = root.querySelector<HTMLButtonElement>("[data-action='ebook-next']");
    viewport.dispatchEvent(new Event("scroll"));

    await vi.waitFor(() => {
      expect(nextButton?.disabled).toBe(false);
    });
    nextButton?.click();

    expect(scrollToMock).toHaveBeenCalled();
    expect(root.querySelector<HTMLElement>("[data-role='ebook-count']")?.textContent).toContain("/");
  });
});
