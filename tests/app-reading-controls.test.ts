// @vitest-environment jsdom

import { describe, expect, it } from "vitest";
import { mountReaderApp } from "../src/app";
import { UI_PREFERENCES_STORAGE_KEY } from "../src/lib/ui-preferences";

type StoredUiPreferences = {
  storyCollapsed?: unknown;
  focusReading?: unknown;
  readingScale?: unknown;
};

function readUiPreferences(): StoredUiPreferences {
  const raw = window.localStorage.getItem(UI_PREFERENCES_STORAGE_KEY);
  if (!raw) {
    return {};
  }

  return JSON.parse(raw) as StoredUiPreferences;
}

describe("reader controls", () => {
  it("toggles focus mode and persists reading scale across remount", () => {
    document.body.innerHTML = '<div id="app"></div>';
    window.localStorage.clear();

    const root = document.querySelector<HTMLElement>("#app");
    if (!root) {
      throw new Error("missing root");
    }

    mountReaderApp(root);

    const shellBefore = root.querySelector<HTMLElement>(".shell");
    expect(shellBefore?.classList.contains("focus-reading")).toBe(false);
    expect(shellBefore?.dataset.readingScale).toBe("medium");

    const focusToggle = root.querySelector<HTMLButtonElement>("[data-action='focus-toggle']");
    focusToggle?.click();

    const focusedShell = root.querySelector<HTMLElement>(".shell");
    expect(focusedShell?.classList.contains("focus-reading")).toBe(true);

    const largeScaleButton = root.querySelector<HTMLButtonElement>("[data-action='set-reading-scale'][data-scale='large']");
    largeScaleButton?.click();

    const scaledShell = root.querySelector<HTMLElement>(".shell");
    expect(scaledShell?.dataset.readingScale).toBe("large");

    const stored = readUiPreferences();
    expect(stored.focusReading).toBe(true);
    expect(stored.readingScale).toBe("large");

    document.body.innerHTML = '<div id="app"></div>';
    const remountRoot = document.querySelector<HTMLElement>("#app");
    if (!remountRoot) {
      throw new Error("missing remount root");
    }

    mountReaderApp(remountRoot);

    const remountShell = remountRoot.querySelector<HTMLElement>(".shell");
    expect(remountShell?.classList.contains("focus-reading")).toBe(true);
    expect(remountShell?.dataset.readingScale).toBe("large");
  });
});
