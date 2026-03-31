export type ReopenRecentResult = {
  name: string;
  path?: string;
  size: number;
  lastModified: number;
  mimeType: string;
  bytes: Uint8Array;
};

type DesktopApi = {
  isAvailable: () => boolean;
  reopenRecent: (filePath: string) => Promise<unknown>;
  pickFiles?: () => Promise<unknown>;
};

function getDesktopApi(): DesktopApi | null {
  if (typeof window === "undefined") {
    return null;
  }

  const candidate = (window as Window & { app?: { desktop?: unknown } }).app?.desktop;
  if (!candidate || typeof candidate !== "object") {
    return null;
  }

  const bridge = candidate as Partial<DesktopApi>;
  if (typeof bridge.isAvailable !== "function" || typeof bridge.reopenRecent !== "function") {
    return null;
  }

  return bridge as DesktopApi;
}

function normalizeReopenRecentResult(value: unknown): ReopenRecentResult {
  if (!value || typeof value !== "object") {
    throw new Error("Invalid desktop reopen response.");
  }

  const payload = value as Partial<ReopenRecentResult> & { bytes?: unknown };
  const name = typeof payload.name === "string" ? payload.name : "";
  const path = typeof payload.path === "string" ? payload.path.trim() : "";
  const size = typeof payload.size === "number" ? payload.size : 0;
  const lastModified = typeof payload.lastModified === "number" ? payload.lastModified : 0;
  const mimeType = typeof payload.mimeType === "string" ? payload.mimeType : "application/octet-stream";
  const bytes =
    payload.bytes instanceof Uint8Array
      ? payload.bytes
      : Array.isArray(payload.bytes)
        ? Uint8Array.from(payload.bytes)
        : null;

  if (!name || !bytes) {
    throw new Error("Desktop reopen response is missing required fields.");
  }

  return {
    name,
    path: path || undefined,
    size: Number.isFinite(size) ? size : 0,
    lastModified: Number.isFinite(lastModified) ? lastModified : 0,
    mimeType,
    bytes,
  };
}

export function isAvailable(): boolean {
  const api = getDesktopApi();
  if (!api) {
    return false;
  }

  try {
    return Boolean(api.isAvailable());
  } catch {
    return false;
  }
}

export async function reopenRecent(filePath: string): Promise<ReopenRecentResult> {
  const normalizedPath = filePath.trim();
  if (!normalizedPath) {
    throw new Error("Path is required to reopen a recent file.");
  }

  const api = getDesktopApi();
  if (!api || !api.isAvailable()) {
    throw new Error("Desktop bridge is unavailable in this environment.");
  }

  try {
    const payload = await api.reopenRecent(normalizedPath);
    return normalizeReopenRecentResult(payload);
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to reopen recent file via desktop bridge.");
  }
}

export async function pickFiles(): Promise<ReopenRecentResult[]> {
  const api = getDesktopApi();
  if (!api || !api.isAvailable()) {
    throw new Error("Desktop bridge is unavailable in this environment.");
  }
  if (typeof api.pickFiles !== "function") {
    throw new Error("Desktop file picker is unavailable in this runtime.");
  }

  let payload: unknown;
  try {
    payload = await api.pickFiles();
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to open desktop file picker.");
  }

  if (!Array.isArray(payload)) {
    throw new Error("Invalid desktop file picker response.");
  }

  return payload.map((item) => normalizeReopenRecentResult(item));
}
