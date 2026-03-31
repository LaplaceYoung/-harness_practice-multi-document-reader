import { describe, expect, it } from "vitest";
import {
  extractLikelyTextFromBinary,
  formatBytes,
  getFileExtension,
  inferFileKind,
  inferStructuredTextFormat,
} from "../src/lib/utils";

describe("getFileExtension", () => {
  it("returns normalized suffix", () => {
    expect(getFileExtension("Report.PDF")).toBe("pdf");
    expect(getFileExtension("archive.tar.gz")).toBe("gz");
    expect(getFileExtension("README")).toBe("");
  });
});

describe("inferFileKind", () => {
  it("maps document types to parser categories", () => {
    expect(inferFileKind("slides.pdf", "application/pdf")).toBe("pdf");
    expect(inferFileKind("notes.md", "text/markdown")).toBe("markdown");
    expect(inferFileKind("proposal.doc", "application/msword")).toBe("word");
    expect(inferFileKind("deck.pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation")).toBe("presentation");
    expect(inferFileKind("book.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")).toBe("spreadsheet");
    expect(inferFileKind("kindle.mobi", "application/x-mobipocket-ebook")).toBe("ebook");
    expect(inferFileKind("novel.epub", "application/epub+zip")).toBe("ebook");
    expect(inferFileKind("archive.xps", "application/vnd.ms-xpsdocument")).toBe("ebook");
    expect(inferFileKind("scan.djvu", "image/vnd.djvu")).toBe("ebook");
    expect(inferFileKind("comic.cbz", "application/x-cbz")).toBe("ebook");
    expect(inferFileKind("comic.cbr", "application/x-cbr")).toBe("ebook");
    expect(inferFileKind("hero.png", "image/png")).toBe("image");
    expect(inferFileKind("index.html", "text/html")).toBe("html");
    expect(inferFileKind("book.xhtml", "application/xhtml+xml")).toBe("html");
    expect(inferFileKind("Dockerfile", "text/plain")).toBe("text");
  });
});

describe("inferStructuredTextFormat", () => {
  it("detects structured text variants", () => {
    expect(inferStructuredTextFormat("schema.json", "application/json")).toBe("json");
    expect(inferStructuredTextFormat("config.toml", "application/toml")).toBe("toml");
    expect(inferStructuredTextFormat("pipeline.yaml", "application/x-yaml")).toBe("yaml");
    expect(inferStructuredTextFormat("app.ini", "text/plain")).toBe("ini");
    expect(inferStructuredTextFormat("gradle.properties", "text/plain")).toBe("properties");
    expect(inferStructuredTextFormat("notes.txt", "text/plain")).toBeNull();
  });
});

describe("formatBytes", () => {
  it("prints human-readable sizes", () => {
    expect(formatBytes(64)).toBe("64 B");
    expect(formatBytes(1024)).toBe("1.0 KB");
    expect(formatBytes(1024 * 1024 * 5)).toBe("5.0 MB");
  });
});

describe("extractLikelyTextFromBinary", () => {
  it("extracts readable strings from mixed binary payload", () => {
    const encoder = new TextEncoder();
    const bytes = encoder.encode("\u0000\u0001project roadmap version 2\u0002\u0003");
    const extracted = extractLikelyTextFromBinary(bytes.buffer);

    expect(extracted).toContain("project roadmap version 2");
  });
});
