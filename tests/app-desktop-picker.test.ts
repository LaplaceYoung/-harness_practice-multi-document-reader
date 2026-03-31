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

describe("desktop picker open action", () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    window.localStorage.clear();
    parseDocumentMock.mockReset();
    bridgeAvailableMock.mockReset();
    pickFilesMock.mockReset();
    reopenRecentMock.mockReset();

    bridgeAvailableMock.mockReturnValue(true);
    parseDocumentMock.mockResolvedValue({
      mode: "html",
      html: '<article class="reader-prose"><p>from parser</p></article>',
      notes: [],
      kind: "markdown",
    });
  });

  it("uses desktop bridge picker when open button is clicked", async () => {
    pickFilesMock.mockResolvedValue([
      {
        name: "alpha.md",
        path: "C:/docs/alpha.md",
        size: 8,
        lastModified: 123,
        mimeType: "text/markdown",
        bytes: new Uint8Array([35, 32, 97, 108, 112, 104, 97]),
      },
    ]);

    const root = document.querySelector<HTMLElement>("#app");
    if (!root) {
      throw new Error("missing root");
    }

    mountReaderApp(root);

    const openBtn = root.querySelector<HTMLButtonElement>("[data-action='open-picker']");
    if (!openBtn) {
      throw new Error("missing open button");
    }

    openBtn.click();

    await vi.waitFor(() => {
      expect(pickFilesMock).toHaveBeenCalledTimes(1);
      expect(parseDocumentMock).toHaveBeenCalledTimes(1);
    });

    const parseArg = parseDocumentMock.mock.calls[0]?.[0] as File;
    expect(parseArg.name).toBe("alpha.md");
    expect(reopenRecentMock).not.toHaveBeenCalled();

    await vi.waitFor(() => {
      const activeTitle = root.querySelector<HTMLElement>(".reader-head h2");
      expect(activeTitle?.textContent).toContain("alpha.md");
    });
  });
});
