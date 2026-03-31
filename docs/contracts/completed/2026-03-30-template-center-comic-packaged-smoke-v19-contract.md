# Contract: Template Center + Comic Formats + Packaged Smoke v19

## Scope

- Add in-app template center with one-click template open and batch template load.
- Expand ebook/comic readability with `cbz` direct comic rendering and `cbr` compatibility fallback.
- Deliver packaged smoke loop that covers install/start/template regression.

## Non-Goals

- No annotation system in this sprint.
- No DRM or proprietary cbr decompression implementation.
- No cloud sync or remote storage integration.

## Deliverables

- Template center UI in library panel with per-template and load-all actions.
- Template loader runtime using HTTP fetch with desktop local-file fallback.
- Parser/runtime support for `cbz` and `cbr` ebook handling.
- Template pack expansion with `sample.cbz` and `sample.cbr` plus full extension coverage.
- Packaged smoke script for install/start/template regression.
- Regression tests for template loader, comic parsing, and template pack integrity.

## Verification

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1`
- `npm run templates:generate`
- `npm run lint`
- `npm.cmd run test`
- `npm.cmd run build`
- `npm.cmd run build:electron`
- `npm.cmd run build:tauri`
- `npm run smoke:packaged`

## Evaluation Thresholds

- User can load template files directly inside app without manual file browsing.
- `cbz` renders comic pages in ebook view; `cbr` opens through compatibility fallback.
- Packaged smoke script verifies install/start and template regression end-to-end.
- Existing reader/search/session/bookmark behavior remains stable.

## Failure Conditions

- Template center action exists but cannot open files.
- `cbz/cbr` treated as unsupported binary without ebook-mode handling.
- Packaged smoke does not validate both startup and template regression.
- Regression in baseline multi-document workflow.

## Risks And Unknowns

- CBR remains compatibility fallback due lack of built-in RAR parsing in current stack.
- Embedded preview capabilities differ by runtime for certain ebook container formats.
