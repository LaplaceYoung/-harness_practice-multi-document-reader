import { describe, expect, it } from "vitest";
import JSZip from "jszip";
import { extractTextFromPptxBuffer, parseDocument } from "../src/parsers";

const SLIDE_XML = `<?xml version="1.0" encoding="UTF-8"?>
<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:sp>
        <p:txBody>
          <a:p>
            <a:r>
              <a:t>Hello Deck</a:t>
            </a:r>
          </a:p>
          <a:p>
            <a:r>
              <a:t>Second Line</a:t>
            </a:r>
          </a:p>
        </p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:sld>`;

describe("presentation parsing", () => {
  it("extracts slide text from minimal pptx zip", async () => {
    const zip = new JSZip();
    zip.file("ppt/slides/slide1.xml", SLIDE_XML);
    const buffer = await zip.generateAsync({ type: "arraybuffer" });

    const slides = await extractTextFromPptxBuffer(buffer);

    expect(slides).toHaveLength(1);
    expect(slides[0]).toContain("Hello Deck");
    expect(slides[0]).toContain("Second Line");
  });

  it("parses pptx via parseDocument", async () => {
    const zip = new JSZip();
    zip.file("ppt/slides/slide1.xml", SLIDE_XML);
    const buffer = await zip.generateAsync({ type: "arraybuffer" });
    const file = new File([new Uint8Array(buffer)], "demo.pptx", {
      type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    });

    const parsed = await parseDocument(file);

    expect(parsed.kind).toBe("presentation");
    expect(parsed.mode).toBe("html");
    expect(parsed.html).toContain("Hello Deck");
  });
});
