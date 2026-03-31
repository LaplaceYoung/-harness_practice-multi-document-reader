# Template Center + Comic Formats + Packaged Smoke v19 Execution Plan

## Goal

Complete the remaining staged tasks end-to-end: in-app template center, broader direct-read formats (`cbz/cbr`), and packaged install/start/template smoke verification.

## Task Breakdown

### Task 1: Template Center Runtime

Ownership:
- `src/app.ts`
- `src/lib/i18n.ts`
- `src/styles.css`
- `tests/app-template-loader.test.ts`

Expected output:
- Template panel in library with single-template load and load-all.
- Fetch-based template loading with desktop local fallback.
- Template loading status/error feedback.
- Regression test for template action behavior.

### Task 2: Comic/Ebook Format Expansion

Ownership:
- `src/lib/utils.ts`
- `src/parsers.ts`
- `tests/utils.test.ts`
- `tests/parsers-ebook.test.ts`

Expected output:
- `cbz/cbr` mapped to ebook kind.
- CBZ comic image render pipeline.
- CBR compatibility fallback handling.
- Object URL lifecycle management for comic/image payloads.

### Task 3: Template Pack + Smoke Pipeline

Ownership:
- `scripts/generate-preview-templates.mjs`
- `public/templates/*`
- `scripts/packaged-smoke-test.ps1`
- `tests/template-pack-regression.test.ts`
- `package.json`
- `README.md`

Expected output:
- Expanded template set (including comic + office/openxml coverage).
- Template regression test and dedicated npm scripts.
- Packaged smoke script for install/start/template checks.

## Verification Gates

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1`
- `npm run templates:generate`
- `npm run lint`
- `npm.cmd run test`
- `npm.cmd run build`
- `npm.cmd run build:electron`
- `npm.cmd run build:tauri`
- `npm run smoke:packaged`

## Definition of Done

- Three requested steps are implemented and executable.
- Tests/build/package/smoke all pass.
- Harness artifacts are updated with concrete evidence.
