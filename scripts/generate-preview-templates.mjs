import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import JSZip from "jszip";
import XLSX from "xlsx";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const outDir = path.join(projectRoot, "public", "templates");

function buildPdfBuffer() {
  const stream = [
    "BT",
    "/F1 22 Tf",
    "72 720 Td",
    "(Reader Template PDF) Tj",
    "0 -30 Td",
    "(Direct PDF display sample) Tj",
    "ET",
    "",
  ].join("\n");

  const objects = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
    `4 0 obj\n<< /Length ${Buffer.byteLength(stream, "utf8")} >>\nstream\n${stream}endstream\nendobj\n`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [];
  for (const object of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += object;
  }

  const xrefStart = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (const offset of offsets) {
    pdf += `${offset.toString().padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  return Buffer.from(pdf, "utf8");
}

async function buildEpubBuffer() {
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
<package xmlns="http://www.idpf.org/2007/opf" version="3.0">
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
    <h1>Template EPUB</h1>
    <p>This chapter demonstrates ebook mode rendering.</p>
  </body>
</html>`,
  );

  return zip.generateAsync({ type: "nodebuffer" });
}

async function buildDocxBuffer() {
  const zip = new JSZip();
  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`,
  );
  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`,
  );
  zip.file(
    "word/document.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:r><w:t>Template DOCX document</w:t></w:r></w:p>
    <w:p><w:r><w:t>Used for parser preview validation.</w:t></w:r></w:p>
    <w:sectPr>
      <w:pgSz w:w="12240" w:h="15840"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`,
  );
  return zip.generateAsync({ type: "nodebuffer" });
}

async function buildPptxBuffer() {
  const zip = new JSZip();
  zip.file(
    "ppt/slides/slide1.xml",
    `<?xml version="1.0" encoding="UTF-8"?>
<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:sp>
        <p:txBody>
          <a:p><a:r><a:t>Template PPTX</a:t></a:r></a:p>
          <a:p><a:r><a:t>Slide parser preview</a:t></a:r></a:p>
        </p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:sld>`,
  );
  return zip.generateAsync({ type: "nodebuffer" });
}

function buildSpreadsheetBuffer(bookType) {
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.aoa_to_sheet([
    ["name", "type", "status"],
    ["Template XLSX", "spreadsheet", "ready"],
    ["Template ODS", "spreadsheet", "ready"],
  ]);
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
  return XLSX.write(workbook, { type: "buffer", bookType });
}

async function buildCbzBuffer() {
  const zip = new JSZip();
  const tinyPng = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4////fwAJ+wP+fQ6fGQAAAABJRU5ErkJggg==",
    "base64",
  );
  zip.file("001.png", tinyPng);
  zip.file("002.png", tinyPng);
  return zip.generateAsync({ type: "nodebuffer" });
}

async function main() {
  await mkdir(outDir, { recursive: true });

  const textTemplates = [
    ["sample.md", "# Template Markdown\n\n- Lightweight reader\n- Multi-document workflow\n- Anthropic-inspired layout\n"],
    ["sample.txt", "Template plain text file for direct reading.\nUse this to verify long-form readability.\n"],
    ["sample.json", JSON.stringify({ app: "Reader Atelier", mode: "template", features: ["pdf", "ebook", "structured"] }, null, 2)],
    ["sample.toml", 'title = "Reader Atelier"\n[ebook]\nmode = "enabled"\ndirect_pdf = true\n'],
    ["sample.yaml", "app:\n  name: Reader Atelier\n  mode: template\nebook:\n  direct_pdf: true\n"],
    ["sample.ini", "[reader]\nmode=template\nfocus=true\n"],
    ["sample.properties", "theme=paper\nreader.mode=template\n"],
    ["sample.csv", "name,type,status\nTemplate PDF,pdf,ready\nTemplate EPUB,ebook,ready\n"],
    ["sample.tsv", "name\ttype\tstatus\nTemplate MOBI\tebook\tcompat\nTemplate FB2\tebook\tready\n"],
    ["sample.doc", "Template DOC payload for legacy compatibility fallback."],
    ["sample.rtf", "{\\rtf1\\ansi\\deff0 {\\fonttbl {\\f0 Arial;}}\\f0\\fs24 Template RTF document for preview.}"],
    ["sample.ppt", "Template PPT payload for compatibility fallback."],
    ["sample.odp", "Template ODP payload for compatibility fallback."],
    ["sample.html", "<!doctype html><html><body><h1>Template HTML</h1><p>Safe HTML preview sample.</p></body></html>"],
    ["sample.xhtml", "<?xml version=\"1.0\"?><html xmlns=\"http://www.w3.org/1999/xhtml\"><body><h1>Template XHTML</h1><p>XHTML direct preview sample.</p></body></html>"],
    ["sample.xml", "<?xml version=\"1.0\"?><root><title>Template XML</title><note>Structured text fallback sample.</note></root>"],
    ["sample.fb2", "<?xml version=\"1.0\" encoding=\"utf-8\"?><FictionBook><description><title-info><book-title>Template FB2</book-title></title-info></description><body><section><title><p>Chapter 1</p></title><p>FB2 ebook direct text sample.</p></section></body></FictionBook>"],
    ["sample.mobi", "BOOKMOBI template payload for compatibility fallback preview."],
    ["sample.azw3", "AZW3 template payload for compatibility fallback preview."],
    ["sample.cbr", "Rar! template payload for CBR compatibility fallback preview."],
    ["sample.xps", "<?xml version=\"1.0\"?><FixedDocumentSequence><DocumentReference Source=\"template\"/></FixedDocumentSequence>"],
    ["sample.djvu", "AT&TFORMDJVU template payload for direct embed compatibility preview."],
    [
      "README.md",
      "# Template Preview Pack\n\nUse these files to verify parser/render behavior quickly.\n\n## Included\n\n- `sample.pdf`: direct PDF embed mode\n- `sample.epub`: structured ebook chapter render\n- `sample.docx`: structured DOCX parse template\n- `sample.pptx`: slide text extraction template\n- `sample.xlsx`, `sample.xls`, `sample.ods`: spreadsheet templates\n- `sample.cbz`: comic image-book render template\n- `sample.mobi`, `sample.azw3`, `sample.cbr`: ebook compatibility fallback\n- `sample.fb2`: FB2 direct text chapter extraction\n- `sample.xps`, `sample.djvu`: ebook direct embed compatibility path\n- compatibility placeholders: `sample.doc`, `sample.rtf`, `sample.ppt`, `sample.odp`\n- text/structured examples: `md/txt/json/toml/yaml/ini/properties/csv/tsv/html/xhtml/xml`\n",
    ],
  ];

  await Promise.all(textTemplates.map(([name, content]) => writeFile(path.join(outDir, name), content, "utf8")));
  await writeFile(path.join(outDir, "sample.pdf"), buildPdfBuffer());
  await writeFile(path.join(outDir, "sample.epub"), await buildEpubBuffer());
  await writeFile(path.join(outDir, "sample.docx"), await buildDocxBuffer());
  await writeFile(path.join(outDir, "sample.pptx"), await buildPptxBuffer());
  await writeFile(path.join(outDir, "sample.xlsx"), buildSpreadsheetBuffer("xlsx"));
  await writeFile(path.join(outDir, "sample.xls"), buildSpreadsheetBuffer("biff8"));
  await writeFile(path.join(outDir, "sample.ods"), buildSpreadsheetBuffer("ods"));
  await writeFile(path.join(outDir, "sample.cbz"), await buildCbzBuffer());

  console.log(`Template preview pack generated at ${outDir}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
