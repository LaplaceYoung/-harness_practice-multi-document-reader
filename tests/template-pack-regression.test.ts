// @vitest-environment jsdom

import { describe, expect, it } from "vitest";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { parseDocument } from "../src/parsers";

const TEMPLATE_DIR = path.resolve(process.cwd(), "public", "templates");

const REQUIRED_TEMPLATE_FILES = [
  "sample.pdf",
  "sample.epub",
  "sample.mobi",
  "sample.azw3",
  "sample.fb2",
  "sample.cbz",
  "sample.cbr",
  "sample.xps",
  "sample.djvu",
  "sample.docx",
  "sample.doc",
  "sample.rtf",
  "sample.pptx",
  "sample.ppt",
  "sample.odp",
  "sample.xlsx",
  "sample.xls",
  "sample.ods",
  "sample.csv",
  "sample.tsv",
  "sample.json",
  "sample.toml",
  "sample.yaml",
  "sample.ini",
  "sample.properties",
  "sample.md",
  "sample.txt",
  "sample.html",
  "sample.xhtml",
  "sample.xml",
] as const;

const MIME_BY_EXT: Record<string, string> = {
  pdf: "application/pdf",
  epub: "application/epub+zip",
  mobi: "application/x-mobipocket-ebook",
  azw3: "application/vnd.amazon.ebook",
  fb2: "application/xml",
  cbz: "application/x-cbz",
  cbr: "application/x-cbr",
  xps: "application/vnd.ms-xpsdocument",
  djvu: "image/vnd.djvu",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  doc: "application/msword",
  rtf: "application/rtf",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ppt: "application/vnd.ms-powerpoint",
  odp: "application/vnd.oasis.opendocument.presentation",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  xls: "application/vnd.ms-excel",
  ods: "application/vnd.oasis.opendocument.spreadsheet",
  csv: "text/csv",
  tsv: "text/tab-separated-values",
  json: "application/json",
  toml: "application/toml",
  yaml: "application/x-yaml",
  ini: "text/plain",
  properties: "text/plain",
  md: "text/markdown",
  txt: "text/plain",
  html: "text/html",
  xhtml: "application/xhtml+xml",
  xml: "application/xml",
};

function extensionOf(fileName: string): string {
  const index = fileName.lastIndexOf(".");
  return index >= 0 ? fileName.slice(index + 1).toLowerCase() : "";
}

describe("template pack regression", () => {
  it("contains all required template files with non-zero size", async () => {
    for (const fileName of REQUIRED_TEMPLATE_FILES) {
      const target = path.join(TEMPLATE_DIR, fileName);
      const info = await stat(target);
      expect(info.isFile()).toBe(true);
      expect(info.size).toBeGreaterThan(0);
    }
  });

  it("parses representative template files without throwing", async () => {
    const sampleSet = [
      "sample.pdf",
      "sample.epub",
      "sample.fb2",
      "sample.cbz",
      "sample.cbr",
      "sample.docx",
      "sample.pptx",
      "sample.xlsx",
      "sample.json",
      "sample.html",
    ] as const;

    for (const fileName of sampleSet) {
      const bytes = await readFile(path.join(TEMPLATE_DIR, fileName));
      const ext = extensionOf(fileName);
      const mime = MIME_BY_EXT[ext] || "application/octet-stream";
      const file = new File([new Uint8Array(bytes)], fileName, { type: mime });

      const parsed = await parseDocument(file);
      expect(parsed.kind).toBeTruthy();
      expect(parsed.mode).toMatch(/^(html|embed|image)$/);
    }
  });
});
