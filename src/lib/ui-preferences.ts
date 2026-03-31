export const UI_PREFERENCES_STORAGE_KEY = "reader-atelier/ui-preferences-v1";

export type ReadingScale = "small" | "medium" | "large";

export type ReaderUiPreferences = {
  storyCollapsed: boolean;
  focusReading: boolean;
  readingScale: ReadingScale;
  updatedAt: number;
};

function toInt(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.trunc(value);
  }
  if (typeof value === "string") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return Math.trunc(parsed);
    }
  }
  return Date.now();
}

function toBool(value: unknown, fallback = false): boolean {
  if (typeof value === "boolean") {
    return value;
  }
  if (typeof value === "string") {
    if (value.toLowerCase() === "true") {
      return true;
    }
    if (value.toLowerCase() === "false") {
      return false;
    }
  }
  return fallback;
}

function toReadingScale(value: unknown, fallback: ReadingScale = "medium"): ReadingScale {
  if (value === "small" || value === "medium" || value === "large") {
    return value;
  }
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (normalized === "s" || normalized === "small") {
      return "small";
    }
    if (normalized === "m" || normalized === "medium") {
      return "medium";
    }
    if (normalized === "l" || normalized === "large") {
      return "large";
    }
  }
  return fallback;
}

export function emptyUiPreferences(now = Date.now()): ReaderUiPreferences {
  return {
    storyCollapsed: false,
    focusReading: false,
    readingScale: "medium",
    updatedAt: now,
  };
}

export function safeParseUiPreferences(raw: string | null | undefined): ReaderUiPreferences {
  if (!raw) {
    return emptyUiPreferences();
  }

  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return {
      storyCollapsed: toBool(parsed.storyCollapsed, false),
      focusReading: toBool(parsed.focusReading, false),
      readingScale: toReadingScale(parsed.readingScale, "medium"),
      updatedAt: toInt(parsed.updatedAt),
    };
  } catch {
    return emptyUiPreferences();
  }
}

export function loadUiPreferences(
  storage: Storage,
  key = UI_PREFERENCES_STORAGE_KEY,
): ReaderUiPreferences {
  try {
    return safeParseUiPreferences(storage.getItem(key));
  } catch {
    return emptyUiPreferences();
  }
}

export function saveUiPreferences(
  storage: Storage,
  value: ReaderUiPreferences,
  key = UI_PREFERENCES_STORAGE_KEY,
): ReaderUiPreferences {
  const normalized: ReaderUiPreferences = {
    storyCollapsed: Boolean(value.storyCollapsed),
    focusReading: Boolean(value.focusReading),
    readingScale: toReadingScale(value.readingScale, "medium"),
    updatedAt: toInt(value.updatedAt),
  };

  try {
    storage.setItem(key, JSON.stringify(normalized));
  } catch {
    return normalized;
  }

  return normalized;
}

export function setStoryStripCollapsed(
  storage: Storage,
  collapsed: boolean,
  key = UI_PREFERENCES_STORAGE_KEY,
): ReaderUiPreferences {
  const current = loadUiPreferences(storage, key);
  const next: ReaderUiPreferences = {
    ...current,
    storyCollapsed: collapsed,
    updatedAt: Date.now(),
  };
  return saveUiPreferences(storage, next, key);
}

export function setFocusReading(
  storage: Storage,
  focused: boolean,
  key = UI_PREFERENCES_STORAGE_KEY,
): ReaderUiPreferences {
  const current = loadUiPreferences(storage, key);
  const next: ReaderUiPreferences = {
    ...current,
    focusReading: focused,
    updatedAt: Date.now(),
  };
  return saveUiPreferences(storage, next, key);
}

export function setReadingScale(
  storage: Storage,
  scale: ReadingScale,
  key = UI_PREFERENCES_STORAGE_KEY,
): ReaderUiPreferences {
  const current = loadUiPreferences(storage, key);
  const next: ReaderUiPreferences = {
    ...current,
    readingScale: toReadingScale(scale, "medium"),
    updatedAt: Date.now(),
  };
  return saveUiPreferences(storage, next, key);
}
