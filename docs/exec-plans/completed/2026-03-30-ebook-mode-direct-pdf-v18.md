# Ebook Mode + Direct PDF + Template Pack v18 Execution Plan

## Goal

Deliver ebook-first reading behavior with direct PDF display, expand direct-readable formats, and ship a template sample pack for preview validation.

## Task Breakdown

### Task 1: Parser + Kind Contract

Ownership:
- `src/lib/utils.ts`
- `src/parsers.ts`
- `tests/utils.test.ts`
- `tests/parsers-ebook.test.ts`

Expected output:
- Add/expand `ebook` file kind (`epub`, `mobi`, `azw3`, `fb2`, `xps`, `djvu`, `djv`).
- Replace PDF text extraction path with direct embed mode contract.
- Add structured extraction for EPUB and FB2.
- Preserve compatibility fallback for MOBI/AZW3.

### Task 2: App Rendering + UI Copy

Ownership:
- `src/app.ts`
- `src/styles.css`
- `src/lib/i18n.ts`
- `tests/app-pdf-staged-readiness.test.ts`

Expected output:
- Remove staged PDF preview/hydration flow from app runtime.
- Add `embed` render branch and object URL lifecycle cleanup.
- Add ebook-oriented content/visual class handling.
- Extend accepted suffix list and localized copy.

### Task 3: Template Preview Pack

Ownership:
- `scripts/generate-preview-templates.mjs`
- `public/templates/*`
- `package.json`
- `README.md`

Expected output:
- Deterministic sample generation for key formats.
- Include `sample.pdf`, `sample.epub`, `sample.mobi`, `sample.azw3`, `sample.fb2`, `sample.xps`, `sample.djvu` and structured text/html samples.
- Add npm script: `npm run templates:generate`.

## Integration Steps

1. Align parser/app contract fields (`mode: embed`, `embedUrl`, `embedMimeType`).
2. Ensure object URL release logic handles image + embed modes.
3. Keep cross-search behavior stable (non-HTML docs remain filename-only indexed).
4. Replace obsolete staged PDF assertions with direct embed + ebook checks.
5. Generate and verify template pack artifacts.

## Verification Gates

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1`
- `npm run lint`
- `npm.cmd run test`
- `npm.cmd run build`
- `npm.cmd run build:electron`
- `npm.cmd run build:tauri`

## Definition of Done

- PDF opens in direct embedded viewer.
- Ebook formats open through ebook-mode paths (structured or compatibility).
- Template pack exists and is reproducible by script.
- All verification gates pass and artifacts are archived.
