// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from "vitest";

const { parseDocumentMock, bridgeAvailableMock, reopenRecentMock, pickFilesMock } = vi.hoisted(() => ({
  parseDocumentMock: vi.fn(),
  bridgeAvailableMock: vi.fn(),
  reopenRecentMock: vi.fn(),
  pickFilesMock: vi.fn(),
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

describe("recent reopen loop", () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    window.localStorage.clear();
    parseDocumentMock.mockReset();
    bridgeAvailableMock.mockReset();
    pickFilesMock.mockReset();
    reopenRecentMock.mockReset();
    bridgeAvailableMock.mockReturnValue(true);
    pickFilesMock.mockResolvedValue([]);
  });

  it("reopens closed recent file via desktop bridge", async () => {
    parseDocumentMock.mockResolvedValue({
      mode: "html",
      html: '<article class="reader-prose"><p>from parser</p></article>',
      notes: [],
      kind: "markdown",
    });

    reopenRecentMock.mockResolvedValue({
      name: "alpha.md",
      size: 9,
      lastModified: 123,
      mimeType: "text/markdown",
      bytes: new Uint8Array([35, 32, 114, 101, 111, 112, 101, 110]),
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

    const sourceFile = new File(["# alpha"], "alpha.md", { type: "text/markdown", lastModified: 123 });
    Object.defineProperty(sourceFile, "path", {
      value: "C:/docs/alpha.md",
      configurable: true,
    });
    setInputFiles(fileInput, [sourceFile]);
    fileInput.dispatchEvent(new Event("change", { bubbles: true }));

    const closeBtn = root.querySelector<HTMLElement>("[data-action='close-doc']");
    closeBtn?.click();

    const recentButton = root.querySelector<HTMLElement>("[data-action='recent-doc']");
    recentButton?.click();

    await vi.waitFor(() => {
      expect(reopenRecentMock).toHaveBeenCalledWith("C:/docs/alpha.md");
    });

    const recentError = root.querySelector<HTMLElement>(".recent-error");
    expect(recentError).toBeNull();
  });

  it("shows explicit error when desktop reopen fails", async () => {
    parseDocumentMock.mockResolvedValue({
      mode: "html",
      html: '<article class="reader-prose"><p>from parser</p></article>',
      notes: [],
      kind: "markdown",
    });

    reopenRecentMock.mockRejectedValue(new Error("Recent file does not exist"));

    const root = document.querySelector<HTMLElement>("#app");
    if (!root) {
      throw new Error("missing root");
    }

    mountReaderApp(root);

    const fileInput = root.querySelector<HTMLInputElement>('[data-role="file-input"]');
    if (!fileInput) {
      throw new Error("missing file input");
    }

    const sourceFile = new File(["# alpha"], "alpha.md", { type: "text/markdown", lastModified: 123 });
    Object.defineProperty(sourceFile, "path", {
      value: "C:/docs/alpha.md",
      configurable: true,
    });
    setInputFiles(fileInput, [sourceFile]);
    fileInput.dispatchEvent(new Event("change", { bubbles: true }));

    const closeBtn = root.querySelector<HTMLElement>("[data-action='close-doc']");
    closeBtn?.click();

    const recentButton = root.querySelector<HTMLElement>("[data-action='recent-doc']");
    recentButton?.click();

    await vi.waitFor(() => {
      const error = root.querySelector<HTMLElement>(".recent-error");
      expect(error?.textContent ?? "").toContain("Reopen failed");
      expect(error?.textContent ?? "").toContain("Recent file does not exist");
    });
  });
});
