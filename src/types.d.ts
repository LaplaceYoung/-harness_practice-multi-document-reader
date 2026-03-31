declare module "mammoth/mammoth.browser";

type DesktopReopenRecentResult = {
  name: string;
  path?: string;
  size: number;
  lastModified: number;
  mimeType: string;
  bytes: Uint8Array;
};

type DesktopBridgeApi = {
  isAvailable: () => boolean;
  reopenRecent: (filePath: string) => Promise<DesktopReopenRecentResult>;
  pickFiles?: () => Promise<DesktopReopenRecentResult[]>;
};

interface Window {
  app?: {
    desktop?: DesktopBridgeApi;
  };
}
