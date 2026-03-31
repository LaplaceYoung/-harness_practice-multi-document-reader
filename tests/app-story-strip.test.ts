// @vitest-environment jsdom

import { describe, expect, it } from "vitest";
import { mountReaderApp } from "../src/app";
import { UI_PREFERENCES_STORAGE_KEY } from "../src/lib/ui-preferences";

function readStoryCollapsed(): boolean {
  const raw = window.localStorage.getItem(UI_PREFERENCES_STORAGE_KEY);
  if (!raw) {
    return false;
  }

  const parsed = JSON.parse(raw) as { storyCollapsed?: unknown };
  return parsed.storyCollapsed === true;
}

describe("story strip toggle", () => {
  it("supports keyboard toggle and persists collapsed state across remount", () => {
    document.body.innerHTML = '<div id="app"></div>';
    window.localStorage.clear();

    const root = document.querySelector<HTMLElement>("#app");
    if (!root) {
      throw new Error("missing root");
    }

    mountReaderApp(root);

    const firstStrip = root.querySelector<HTMLElement>(".story-strip");
    expect(firstStrip?.classList.contains("is-collapsed")).toBe(false);

    window.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "V",
        ctrlKey: true,
        shiftKey: true,
        bubbles: true,
      }),
    );

    const collapsedStrip = root.querySelector<HTMLElement>(".story-strip");
    expect(collapsedStrip?.classList.contains("is-collapsed")).toBe(true);
    expect(readStoryCollapsed()).toBe(true);

    const firstHint = root.querySelector<HTMLElement>(".hint");
    expect(firstHint?.textContent ?? "").toContain("Compact");

    document.body.innerHTML = '<div id="app"></div>';
    const remountRoot = document.querySelector<HTMLElement>("#app");
    if (!remountRoot) {
      throw new Error("missing remount root");
    }

    mountReaderApp(remountRoot);

    const remountStrip = remountRoot.querySelector<HTMLElement>(".story-strip");
    expect(remountStrip?.classList.contains("is-collapsed")).toBe(true);

    const remountHint = remountRoot.querySelector<HTMLElement>(".hint");
    expect(remountHint?.textContent ?? "").toContain("Compact");

    const remountToggle = remountRoot.querySelector<HTMLElement>("[data-action='story-toggle']");
    remountToggle?.click();

    const expandedStrip = remountRoot.querySelector<HTMLElement>(".story-strip");
    expect(expandedStrip?.classList.contains("is-collapsed")).toBe(false);
    expect(readStoryCollapsed()).toBe(false);
  });
});
