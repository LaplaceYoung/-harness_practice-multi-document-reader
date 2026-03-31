import { describe, expect, it } from "vitest";
import {
  UI_PREFERENCES_STORAGE_KEY,
  emptyUiPreferences,
  loadUiPreferences,
  safeParseUiPreferences,
  saveUiPreferences,
  setFocusReading,
  setReadingScale,
  setStoryStripCollapsed,
} from "../src/lib/ui-preferences";

class MemoryStorage implements Storage {
  private data = new Map<string, string>();

  get length(): number {
    return this.data.size;
  }

  clear(): void {
    this.data.clear();
  }

  getItem(key: string): string | null {
    return this.data.has(key) ? this.data.get(key) ?? null : null;
  }

  key(index: number): string | null {
    return Array.from(this.data.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.data.delete(key);
  }

  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
}

describe("ui-preferences", () => {
  it("returns defaults for empty and malformed payload", () => {
    const empty = safeParseUiPreferences(null);
    expect(empty.storyCollapsed).toBe(false);
    expect(empty.focusReading).toBe(false);
    expect(empty.readingScale).toBe("medium");

    const malformed = safeParseUiPreferences("{bad-json");
    expect(malformed.storyCollapsed).toBe(false);
    expect(malformed.focusReading).toBe(false);
    expect(malformed.readingScale).toBe("medium");
    expect(typeof malformed.updatedAt).toBe("number");
  });

  it("sanitizes payload values", () => {
    const parsed = safeParseUiPreferences(
      JSON.stringify({
        storyCollapsed: "true",
        focusReading: "true",
        readingScale: "L",
        updatedAt: "123",
      }),
    );

    expect(parsed.storyCollapsed).toBe(true);
    expect(parsed.focusReading).toBe(true);
    expect(parsed.readingScale).toBe("large");
    expect(parsed.updatedAt).toBe(123);
  });

  it("loads and saves preferences via storage", () => {
    const storage = new MemoryStorage();

    const seeded = saveUiPreferences(storage, {
      storyCollapsed: true,
      focusReading: true,
      readingScale: "small",
      updatedAt: 99,
    });

    expect(seeded.storyCollapsed).toBe(true);
    expect(seeded.focusReading).toBe(true);
    expect(seeded.readingScale).toBe("small");

    const loaded = loadUiPreferences(storage);
    expect(loaded.storyCollapsed).toBe(true);
    expect(loaded.focusReading).toBe(true);
    expect(loaded.readingScale).toBe("small");
    expect(loaded.updatedAt).toBe(99);
  });

  it("updates story-collapsed flag with timestamp refresh", () => {
    const storage = new MemoryStorage();
    saveUiPreferences(storage, emptyUiPreferences(1));

    const next = setStoryStripCollapsed(storage, true);
    expect(next.storyCollapsed).toBe(true);
    expect(next.updatedAt).toBeGreaterThan(1);

    const roundtrip = loadUiPreferences(storage);
    expect(roundtrip.storyCollapsed).toBe(true);
  });

  it("supports custom storage key", () => {
    const storage = new MemoryStorage();
    const key = `${UI_PREFERENCES_STORAGE_KEY}-custom`;

    setStoryStripCollapsed(storage, true, key);

    expect(loadUiPreferences(storage).storyCollapsed).toBe(false);
    expect(loadUiPreferences(storage, key).storyCollapsed).toBe(true);
  });

  it("updates focus and reading scale with timestamp refresh", () => {
    const storage = new MemoryStorage();
    saveUiPreferences(storage, emptyUiPreferences(1));

    const focused = setFocusReading(storage, true);
    expect(focused.focusReading).toBe(true);
    expect(focused.updatedAt).toBeGreaterThan(1);

    const scaled = setReadingScale(storage, "large");
    expect(scaled.readingScale).toBe("large");

    const roundtrip = loadUiPreferences(storage);
    expect(roundtrip.focusReading).toBe(true);
    expect(roundtrip.readingScale).toBe("large");
  });
});
