// @vitest-environment jsdom

import { describe, expect, it } from "vitest";
import JSZip from "jszip";
import { parseDocument } from "../src/parsers";

describe("ebook + direct pdf parsing", () => {
  it("returns direct embed mode for pdf", async () => {
    const file = new File(["%PDF-1.7"], "sample.pdf", { type: "application/pdf" });
    const parsed = await parseDocument(file);

    expect(parsed.kind).toBe("pdf");
    expect(parsed.mode).toBe("embed");
    expect(parsed.embedUrl).toMatch(/^(blob:|data:application\/pdf;base64,)/);
    expect(parsed.embedMimeType).toBe("application/pdf");
  });

  it("opens mobi in ebook compatibility mode", async () => {
    const file = new File(["BOOKMOBI\u0000\u0001chapter one"], "sample.mobi", {
      type: "application/x-mobipocket-ebook",
    });
    const parsed = await parseDocument(file);

    expect(parsed.kind).toBe("ebook");
    expect(parsed.mode).toBe("html");
    expect(parsed.html).toContain("reader-prose-ebook");
  });

  it("parses minimal epub package into ebook chapter html", async () => {
    const zip = new JSZip();
    zip.file(
      "META-INF/container.xml",
      `<?xml version="1.0"?>
      <container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
        <rootfiles>
          <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
        </rootfiles>
      </container>`,
    );
    zip.file(
      "OEBPS/content.opf",
      `<?xml version="1.0" encoding="UTF-8"?>
      <package version="3.0" xmlns="http://www.idpf.org/2007/opf">
        <manifest>
          <item id="chapter1" href="text/chapter1.xhtml" media-type="application/xhtml+xml"/>
        </manifest>
        <spine>
          <itemref idref="chapter1"/>
        </spine>
      </package>`,
    );
    zip.file(
      "OEBPS/text/chapter1.xhtml",
      `<?xml version="1.0" encoding="UTF-8"?>
      <html xmlns="http://www.w3.org/1999/xhtml">
        <body>
          <h1>First chapter</h1>
          <p>Hello EPUB reader.</p>
          <script>window.__unsafe = true</script>
        </body>
      </html>`,
    );

    const buffer = await zip.generateAsync({ type: "arraybuffer" });
    const file = new File([new Uint8Array(buffer)], "book.epub", { type: "application/epub+zip" });
    const parsed = await parseDocument(file);

    expect(parsed.kind).toBe("ebook");
    expect(parsed.mode).toBe("html");
    expect(parsed.html).toContain("First chapter");
    expect(parsed.html).toContain("Hello EPUB reader");
    expect(parsed.html).not.toContain("window.__unsafe");
  });

  it("parses fb2 into ebook readable html", async () => {
    const fb2 = `<?xml version="1.0" encoding="utf-8"?>
<FictionBook>
  <description>
    <title-info>
      <book-title>Template FB2</book-title>
    </title-info>
  </description>
  <body>
    <section>
      <p>First FB2 paragraph.</p>
      <p>Second FB2 paragraph.</p>
    </section>
  </body>
</FictionBook>`;

    const file = new File([fb2], "book.fb2", { type: "application/xml" });
    const parsed = await parseDocument(file);

    expect(parsed.kind).toBe("ebook");
    expect(parsed.mode).toBe("html");
    expect(parsed.html).toContain("Template FB2");
    expect(parsed.html).toContain("First FB2 paragraph");
  });

  it("uses embed compatibility path for xps", async () => {
    const file = new File(["xps template"], "book.xps", { type: "application/vnd.ms-xpsdocument" });
    const parsed = await parseDocument(file);

    expect(parsed.kind).toBe("ebook");
    expect(parsed.mode).toBe("embed");
    expect(parsed.embedMimeType).toBe("application/vnd.ms-xpsdocument");
  });

  it("parses cbz comic into ebook html", async () => {
    const imageBytes = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4////fwAJ+wP+fQ6fGQAAAABJRU5ErkJggg==",
      "base64",
    );
    const zip = new JSZip();
    zip.file("001.png", imageBytes);
    zip.file("002.png", imageBytes);
    const buffer = await zip.generateAsync({ type: "arraybuffer" });
    const file = new File([new Uint8Array(buffer)], "book.cbz", { type: "application/x-cbz" });
    const parsed = await parseDocument(file);

    expect(parsed.kind).toBe("ebook");
    expect(parsed.mode).toBe("html");
    expect(parsed.html).toContain("comic-flow");
    expect(parsed.html).toContain("Page 1");
  });

  it("opens cbr via compatibility fallback", async () => {
    const file = new File(["Rar! template bytes"], "book.cbr", { type: "application/x-cbr" });
    const parsed = await parseDocument(file);

    expect(parsed.kind).toBe("ebook");
    expect(parsed.mode).toBe("html");
    expect(parsed.notes.join(" ")).toContain("CBR");
  });
});
