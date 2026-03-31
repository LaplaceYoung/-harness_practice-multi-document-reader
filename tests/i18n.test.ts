import { describe, expect, it } from "vitest";
import {
  DEFAULT_LOCALE,
  createTranslator,
  detectBrowserLocale,
  resolvePreferredLocale,
} from "../src/lib/i18n";

describe("resolvePreferredLocale", () => {
  it("matches exact supported locales", () => {
    expect(resolvePreferredLocale({ languages: ["zh-CN"] })).toBe("zh-CN");
    expect(resolvePreferredLocale({ language: "en" })).toBe("en");
  });

  it("handles case and underscore normalization", () => {
    expect(resolvePreferredLocale({ language: "zh_cn" })).toBe("zh-CN");
    expect(resolvePreferredLocale({ language: "EN-us" })).toBe("en");
  });

  it("falls back by primary language for regional tags", () => {
    expect(resolvePreferredLocale({ language: "zh-HK" })).toBe("zh-CN");
    expect(resolvePreferredLocale({ language: "en-GB" })).toBe("en");
  });

  it("falls back to default locale for unknown inputs", () => {
    expect(resolvePreferredLocale({ language: "fr-FR" })).toBe(DEFAULT_LOCALE);
    expect(resolvePreferredLocale({ languages: ["de-DE", "fr"] })).toBe(DEFAULT_LOCALE);
    expect(resolvePreferredLocale()).toBe(DEFAULT_LOCALE);
  });

  it("prefers languages over language", () => {
    const resolved = resolvePreferredLocale({
      languages: ["zh-cn"],
      language: "en-US",
    });

    expect(resolved).toBe("zh-CN");
  });
});

describe("createTranslator", () => {
  it("falls back to default locale when key is missing in current locale", () => {
    const t = createTranslator("zh-CN");
    expect(t("debug.defaultOnly")).toBe("Default-only fallback message");
  });

  it("returns key itself when key is missing in both locale and default locale", () => {
    const t = createTranslator("zh-CN");
    expect(t("missing.translation.key")).toBe("missing.translation.key");
  });
});

describe("detectBrowserLocale", () => {
  it("adapts navigator shape and resolves locale", () => {
    expect(detectBrowserLocale({ languages: ["EN_us"], language: "zh-CN" })).toBe("en");
    expect(detectBrowserLocale(undefined)).toBe(DEFAULT_LOCALE);
  });
});
