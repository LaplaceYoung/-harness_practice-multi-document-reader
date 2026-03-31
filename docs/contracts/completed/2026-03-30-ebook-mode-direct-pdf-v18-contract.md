# Contract: Ebook Mode + Direct PDF + Template Pack v18

## Scope

- Enter ebook reading mode for ebook-centric formats (`epub`, `mobi`, `azw3`, `fb2`, `xps`, `djvu`, `djv`).
- Render PDF in direct display mode inside the reader viewport (no OCR-first / text-extract-first path).
- Expand direct-readable coverage (`fb2`, `xhtml`, `xps/djvu` compatibility embed path).
- Provide a reusable template preview pack (one sample file per supported preview extension).

## Non-Goals

- No annotation/markup system in this sprint.
- No DRM unlock/decryption support.
- No session model rewrite.

## Deliverables

- Parser/runtime support for `ebook` kind with multiple reader paths:
  - EPUB structured chapter extraction
  - FB2 paragraph extraction
  - PDF direct embed
  - XPS/DJVU embed compatibility path
  - MOBI/AZW3 compatibility fallback
- App render branch for `embed` mode and ebook-focused visual treatment.
- Updated file picker suffixes and i18n copy.
- Template generation script and generated sample files under `public/templates/`.
- Tests covering new kind inference and parser behavior.

## Verification

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1`
- `npm run lint`
- `npm.cmd run test`
- `npm.cmd run build`
- `npm.cmd run build:electron`
- `npm.cmd run build:tauri`

## Evaluation Thresholds

- Opening a PDF shows embedded direct preview in reader area.
- Opening `epub/mobi/azw3/fb2/xps/djvu/djv` enters ebook reading flow (structured or compatibility).
- Template pack exists and can be used for quick visual verification.
- Existing search/session/tab/bookmark behavior remains stable.

## Failure Conditions

- PDF still rendered as extracted text instead of direct embed.
- Ebook extensions are misclassified into generic binary/text only path.
- No template sample coverage for newly supported direct-reading formats.
- Regressions in baseline multi-document operations.

## Risks And Unknowns

- Embedded preview support varies by runtime/browser for some formats (`xps/djvu`).
- MOBI/AZW3 remain compatibility fallback and may not preserve full document semantics.
