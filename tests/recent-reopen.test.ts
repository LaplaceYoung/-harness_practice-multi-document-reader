import { afterEach, describe, expect, it, vi } from "vitest";
import { safeParseSessionSkeleton } from "../src/lib/session";
import { isAvailable, pickFiles, reopenRecent } from "../src/lib/desktop-bridge";

describe("recent session metadata", () => {
  it("keeps optional path when parsing recent files", () => {
    const parsed = safeParseSessionSkeleton(
      JSON.stringify({
        recentFiles: [
          {
            signature: "alpha.md|1|1",
            name: "alpha.md",
            path: "C:/docs/alpha.md",
            size: 1,
            lastModified: 1,
            mimeType: "text/markdown",
            openedAt: 10,
          },
        ],
      }),
    );

    expect(parsed.recentFiles[0]?.path).toBe("C:/docs/alpha.md");
  });

  it("drops invalid path values", () => {
    const parsed = safeParseSessionSkeleton(
      JSON.stringify({
        recentFiles: [
          {
            signature: "alpha.md|1|1",
            name: "alpha.md",
            path: 123,
            size: 1,
            lastModified: 1,
            mimeType: "text/markdown",
            openedAt: 10,
          },
        ],
      }),
    );

    expect(parsed.recentFiles[0]?.path).toBeUndefined();
  });
});

describe("desktop bridge", () => {
  afterEach(() => {
    delete (globalThis as { window?: Window }).window;
    vi.restoreAllMocks();
  });

  it("reports unavailable in non-desktop environment", () => {
    expect(isAvailable()).toBe(false);
  });

  it("reopens recent files through desktop bridge", async () => {
    (globalThis as { window?: Window }).window = {
      app: {
        desktop: {
          isAvailable: () => true,
          reopenRecent: vi.fn().mockResolvedValue({
            name: "alpha.md",
            path: "C:/docs/alpha.md",
            size: 12,
            lastModified: 34,
            mimeType: "text/markdown",
            bytes: [35, 36],
          }),
          pickFiles: vi.fn(),
        },
      },
    } as unknown as Window;

    expect(isAvailable()).toBe(true);
    const result = await reopenRecent("C:/docs/alpha.md");

    expect(result.name).toBe("alpha.md");
    expect(result.path).toBe("C:/docs/alpha.md");
    expect(result.bytes).toBeInstanceOf(Uint8Array);
    expect(Array.from(result.bytes)).toEqual([35, 36]);
  });

  it("fails with explicit error when bridge is unavailable", async () => {
    await expect(reopenRecent("C:/docs/alpha.md")).rejects.toThrow("Desktop bridge is unavailable");
  });

  it("fails for blank path", async () => {
    (globalThis as { window?: Window }).window = {
      app: {
        desktop: {
          isAvailable: () => true,
          reopenRecent: vi.fn(),
          pickFiles: vi.fn(),
        },
      },
    } as unknown as Window;

    await expect(reopenRecent("  ")).rejects.toThrow("Path is required");
  });

  it("propagates desktop-side reopen failures", async () => {
    (globalThis as { window?: Window }).window = {
      app: {
        desktop: {
          isAvailable: () => true,
          reopenRecent: vi.fn().mockRejectedValue(new Error("No permission to read recent file")),
          pickFiles: vi.fn(),
        },
      },
    } as unknown as Window;

    await expect(reopenRecent("C:/docs/alpha.md")).rejects.toThrow("No permission to read recent file");
  });

  it("opens desktop file picker and normalizes payload", async () => {
    const pickFilesMock = vi.fn().mockResolvedValue([
      {
        name: "alpha.md",
        path: "C:/docs/alpha.md",
        size: 12,
        lastModified: 34,
        mimeType: "text/markdown",
        bytes: [35, 36],
      },
      {
        name: "beta.json",
        path: "C:/docs/beta.json",
        size: 6,
        lastModified: 35,
        mimeType: "application/json",
        bytes: new Uint8Array([123, 125]),
      },
    ]);
    (globalThis as { window?: Window }).window = {
      app: {
        desktop: {
          isAvailable: () => true,
          reopenRecent: vi.fn(),
          pickFiles: pickFilesMock,
        },
      },
    } as unknown as Window;

    const files = await pickFiles();

    expect(pickFilesMock).toHaveBeenCalledTimes(1);
    expect(files).toHaveLength(2);
    expect(files[0]?.path).toBe("C:/docs/alpha.md");
    expect(files[1]?.bytes).toBeInstanceOf(Uint8Array);
  });

  it("fails when desktop file picker is unavailable", async () => {
    (globalThis as { window?: Window }).window = {
      app: {
        desktop: {
          isAvailable: () => true,
          reopenRecent: vi.fn(),
        },
      },
    } as unknown as Window;

    await expect(pickFiles()).rejects.toThrow("Desktop file picker is unavailable");
  });
});
