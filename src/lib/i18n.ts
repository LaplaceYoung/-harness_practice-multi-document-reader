export type SupportedLocale = "en" | "zh-CN";

export const DEFAULT_LOCALE: SupportedLocale = "en";

export type MessageDictionary = Record<string, string>;
export type TranslationCatalog = Record<SupportedLocale, MessageDictionary>;

export const messages: TranslationCatalog = {
  en: {
    "app.eyebrow": "Anthropic-Inspired Minimal Reader",
    "app.name": "Reader Atelier",
    "story.eyebrow": "Visual Lens",
    "story.title": "From Complexity To Clarity",
    "story.description": "A calm visual narrative inspired by collaborative reasoning and structured problem-solving.",
    "story.cardCollaboration": "Collaborative decomposition",
    "story.cardAssembly": "Guided assembly",
    "story.cardComplexity": "Untangling complexity",
    "story.altCollaboration": "Hands collaboratively arranging modular blocks",
    "story.altAssembly": "A hand placing a puzzle piece into a partial board",
    "story.altComplexity": "A hand extracting structured pieces from tangled complexity",
    "empty.eyebrow": "Reader Atelier",
    "empty.title": "Multi-Document Lightweight Reader",
    "empty.description":
      "Drag files into the left panel or use the open button. Supports PDF direct view, EPUB/MOBI/AZW3/FB2/CBZ/CBR/XPS/DJVU ebook mode, and DOCX/XLSX/JSON/TOML/YAML/INI formats.",
    "action.openFiles": "Open Files",
    "action.closeDocument": "Close document",
    "action.collapseVisuals": "Hide visuals",
    "action.expandVisuals": "Show visuals",
    "action.enterFocusReading": "Focus Reading",
    "action.exitFocusReading": "Exit Focus",
    "action.prev": "Prev",
    "action.next": "Next",
    "action.prevPage": "Previous Page",
    "action.nextPage": "Next Page",
    "action.addBookmark": "Add Bookmark",
    "action.deleteBookmark": "Delete bookmark",
    "library.title": "Library",
    "library.dropTips": "Drop files here for quick loading",
    "template.title": "Template Pack",
    "template.loadAll": "Load All",
    "template.loading": "Loading...",
    "template.loadFailed": "Template load failed",
    "recent.title": "Recent Files",
    "recent.reopenUnavailable": "Desktop reopen unavailable for this item",
    "recent.reopenFailed": "Reopen failed",
    "search.crossDocsTitle": "Search Across Docs",
    "search.coverageIndexed": "Indexed",
    "search.coverageFilenameOnly": "filename-only",
    "search.coverageReady": "all docs include full-text index",
    "search.filenameMatch": "filename match",
    "search.placeholder": "Search current or all open documents",
    "search.typePrompt": "Type to search",
    "search.matches": "matches",
    "bookmark.title": "Bookmarks",
    "viewer.parsing": "Parsing",
    "viewer.parseFailed": "Parse failed",
    "viewer.unknownError": "Unknown error",
    "viewer.queued": "Queued...",
    "viewer.embedFallback": "Embedded preview unavailable in this runtime. Please open the file in a system viewer.",
    "status.pending": "Pending",
    "status.parsing": "Parsing",
    "status.ready": "Ready",
    "status.error": "Error",
    "status.unknown": "Unknown",
    "kind.word": "Word",
    "kind.presentation": "Presentation",
    "kind.spreadsheet": "Spreadsheet",
    "kind.ebook": "Ebook",
    "kind.markdown": "Markdown",
    "kind.image": "Image",
    "kind.html": "HTML",
    "kind.text": "Text",
    "kind.binary": "Binary",
    "hint.docs": "docs",
    "hint.parsedCache": "Parsed Cache",
    "hint.compactMode": "Compact",
    "hint.compactOn": "On",
    "hint.compactOff": "Off",
    "hint.compactShortcut": "Ctrl/Cmd+Shift+V",
    "hint.focusMode": "Focus",
    "hint.focusOn": "On",
    "hint.focusOff": "Off",
    "hint.focusShortcut": "Ctrl/Cmd+Shift+R",
    "reader.scaleLabel": "Reading Scale",
    "reader.scaleSmall": "S",
    "reader.scaleMedium": "M",
    "reader.scaleLarge": "L",
    "reader.spreadUnit": "spreads",
    "reader.extensionUnknown": "unknown",
    "debug.defaultOnly": "Default-only fallback message",
  },
  "zh-CN": {
    "app.eyebrow": "\u6781\u7b80\u9605\u8bfb\u5668",
    "app.name": "\u9605\u8bfb\u5de5\u623f",
    "story.eyebrow": "\u89c6\u89c9\u7ebf\u7d22",
    "story.title": "\u4ece\u590d\u6742\u5230\u6e05\u6670",
    "story.description": "\u4ee5\u534f\u4f5c\u63a8\u7406\u4e0e\u7ed3\u6784\u5316\u62c6\u89e3\u4e3a\u7075\u611f\u7684\u5b89\u9759\u53d9\u4e8b\u89c6\u89c9\u6a21\u5757\u3002",
    "story.cardCollaboration": "\u534f\u4f5c\u62c6\u89e3",
    "story.cardAssembly": "\u5f15\u5bfc\u7ec4\u88c5",
    "story.cardComplexity": "\u7406\u987a\u590d\u6742\u6027",
    "story.altCollaboration": "\u591a\u53ea\u624b\u534f\u4f5c\u6392\u5e03\u6a21\u5757\u7acb\u65b9\u4f53",
    "story.altAssembly": "\u624b\u90e8\u5c06\u62fc\u56fe\u5757\u653e\u5165\u90e8\u5206\u62fc\u56fe",
    "story.altComplexity": "\u624b\u90e8\u4ece\u7f20\u7ed5\u7ed3\u6784\u4e2d\u62bd\u79bb\u51fa\u6709\u5e8f\u7247\u6bb5",
    "empty.eyebrow": "\u9605\u8bfb\u5de5\u623f",
    "empty.title": "\u591a\u6587\u6863\u8f7b\u91cf\u9605\u8bfb\u5668",
    "empty.description":
      "\u5c06\u6587\u4ef6\u62d6\u5230\u5de6\u4fa7\u9762\u677f\uff0c\u6216\u4f7f\u7528\u6253\u5f00\u6309\u94ae\u3002\u652f\u6301 PDF \u76f4\u63a5\u5c55\u793a\uff0cEPUB/MOBI/AZW3/FB2/CBZ/CBR/XPS/DJVU \u7535\u5b50\u4e66\u6a21\u5f0f\uff0c\u4ee5\u53ca DOCX/XLSX/JSON/TOML/YAML/INI \u7b49\u683c\u5f0f\u3002",
    "action.openFiles": "\u6253\u5f00\u6587\u4ef6",
    "action.closeDocument": "\u5173\u95ed\u6587\u6863",
    "action.collapseVisuals": "\u9690\u85cf\u63d2\u56fe",
    "action.expandVisuals": "\u663e\u793a\u63d2\u56fe",
    "action.enterFocusReading": "\u4e13\u6ce8\u9605\u8bfb",
    "action.exitFocusReading": "\u9000\u51fa\u4e13\u6ce8",
    "action.prev": "\u4e0a\u4e00\u4e2a",
    "action.next": "\u4e0b\u4e00\u4e2a",
    "action.prevPage": "\u5de6\u7ffb\u4e00\u9875",
    "action.nextPage": "\u53f3\u7ffb\u4e00\u9875",
    "action.addBookmark": "\u6dfb\u52a0\u4e66\u7b7e",
    "action.deleteBookmark": "\u5220\u9664\u4e66\u7b7e",
    "library.title": "\u6587\u6863\u5e93",
    "library.dropTips": "\u62d6\u62fd\u6587\u4ef6\u5230\u8fd9\u91cc\u53ef\u5feb\u901f\u52a0\u8f7d",
    "template.title": "\u6a21\u677f\u5305",
    "template.loadAll": "\u5168\u90e8\u52a0\u8f7d",
    "template.loading": "\u52a0\u8f7d\u4e2d...",
    "template.loadFailed": "\u6a21\u677f\u52a0\u8f7d\u5931\u8d25",
    "recent.title": "\u6700\u8fd1\u6587\u4ef6",
    "recent.reopenUnavailable": "\u5f53\u524d\u9879\u4e0d\u652f\u6301\u684c\u9762\u7aef\u91cd\u65b0\u6253\u5f00",
    "recent.reopenFailed": "\u91cd\u65b0\u6253\u5f00\u5931\u8d25",
    "search.crossDocsTitle": "\u8de8\u6587\u6863\u641c\u7d22",
    "search.coverageIndexed": "\u5df2\u7d22\u5f15",
    "search.coverageFilenameOnly": "\u4ec5\u6587\u4ef6\u540d",
    "search.coverageReady": "\u5168\u90e8\u6587\u6863\u5747\u542b\u5168\u6587\u7d22\u5f15",
    "search.filenameMatch": "\u6587\u4ef6\u540d\u547d\u4e2d",
    "search.placeholder": "\u5728\u5f53\u524d\u6587\u6863\u6216\u5168\u90e8\u6253\u5f00\u6587\u6863\u4e2d\u641c\u7d22",
    "search.typePrompt": "\u8f93\u5165\u5185\u5bb9\u5f00\u59cb\u641c\u7d22",
    "search.matches": "\u5904\u5339\u914d",
    "bookmark.title": "\u4e66\u7b7e",
    "viewer.parsing": "\u89e3\u6790\u4e2d",
    "viewer.parseFailed": "\u89e3\u6790\u5931\u8d25",
    "viewer.unknownError": "\u672a\u77e5\u9519\u8bef",
    "viewer.queued": "\u961f\u5217\u4e2d...",
    "viewer.embedFallback": "\u5f53\u524d\u8fd0\u884c\u73af\u5883\u4e0d\u652f\u6301\u5185\u5d4c\u9884\u89c8\uff0c\u8bf7\u4f7f\u7528\u7cfb\u7edf\u9605\u8bfb\u5668\u6253\u5f00\u6b64\u6587\u4ef6\u3002",
    "status.pending": "\u5f85\u5904\u7406",
    "status.parsing": "\u89e3\u6790\u4e2d",
    "status.ready": "\u5df2\u5c31\u7eea",
    "status.error": "\u5f02\u5e38",
    "status.unknown": "\u672a\u77e5",
    "kind.word": "Word",
    "kind.presentation": "\u6f14\u793a\u6587\u7a3f",
    "kind.spreadsheet": "\u8868\u683c",
    "kind.ebook": "\u7535\u5b50\u4e66",
    "kind.markdown": "Markdown",
    "kind.image": "\u56fe\u50cf",
    "kind.html": "HTML",
    "kind.text": "\u6587\u672c",
    "kind.binary": "\u4e8c\u8fdb\u5236",
    "hint.docs": "\u7bc7\u6587\u6863",
    "hint.parsedCache": "\u89e3\u6790\u7f13\u5b58",
    "hint.compactMode": "\u7d27\u51d1\u6a21\u5f0f",
    "hint.compactOn": "\u5f00",
    "hint.compactOff": "\u5173",
    "hint.compactShortcut": "Ctrl/Cmd+Shift+V",
    "hint.focusMode": "\u4e13\u6ce8",
    "hint.focusOn": "\u5f00",
    "hint.focusOff": "\u5173",
    "hint.focusShortcut": "Ctrl/Cmd+Shift+R",
    "reader.scaleLabel": "\u9605\u8bfb\u6863\u4f4d",
    "reader.scaleSmall": "S",
    "reader.scaleMedium": "M",
    "reader.scaleLarge": "L",
    "reader.spreadUnit": "\u9875",
    "reader.extensionUnknown": "\u672a\u77e5",
  },
};

const exactLocaleMap: Readonly<Record<string, SupportedLocale>> = {
  en: "en",
  "zh-cn": "zh-CN",
};

function normalizeLocaleTag(tag: string): string {
  return tag.trim().replace(/_/g, "-").toLowerCase();
}

function resolveFromTag(tag: string): SupportedLocale | null {
  const normalized = normalizeLocaleTag(tag);
  if (!normalized) {
    return null;
  }

  const exact = exactLocaleMap[normalized];
  if (exact) {
    return exact;
  }

  const primary = normalized.split("-")[0];
  if (primary === "zh") {
    return "zh-CN";
  }
  if (primary === "en") {
    return "en";
  }

  return null;
}

export function resolvePreferredLocale(input?: {
  languages?: readonly string[] | null;
  language?: string | null;
}): SupportedLocale {
  if (input?.languages) {
    for (const language of input.languages) {
      const resolved = resolveFromTag(language);
      if (resolved) {
        return resolved;
      }
    }
  }

  if (input?.language) {
    const resolved = resolveFromTag(input.language);
    if (resolved) {
      return resolved;
    }
  }

  return DEFAULT_LOCALE;
}

export function createTranslator(locale: SupportedLocale): (key: string) => string {
  const localized = messages[locale];
  const fallback = messages[DEFAULT_LOCALE];

  return (key: string): string => localized[key] ?? fallback[key] ?? key;
}

export function detectBrowserLocale(
  nav: Pick<Navigator, "languages" | "language"> | undefined,
): SupportedLocale {
  if (!nav) {
    return DEFAULT_LOCALE;
  }

  return resolvePreferredLocale({
    languages: nav.languages,
    language: nav.language,
  });
}
