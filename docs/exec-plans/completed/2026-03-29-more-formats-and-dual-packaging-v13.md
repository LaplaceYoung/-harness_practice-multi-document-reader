# More Formats + Dual Packaging v13 Execution Plan

## Goal

Add broader file readability with minimal invasive changes, then ship dual desktop packaging paths for Electron and Tauri.

## Tasks

### Task A: Tracking

- Add v13 in-progress entry in `docs/contracts/feature-list.json`.
- Keep v13 contract/plan active until full verification ends.

### Task B: Format Expansion

- Extend file-kind inference for additional code/config/text suffixes.
- Add presentation kind support (`pptx/ppt/odp`) with safe fallback strategy.
- Keep parse router structure unchanged (additive parser function + registry mapping).

### Task C: UI Acceptance Update

- Expand open-file accept suffix list in `src/app.ts`.
- Extend user-facing kind labels via i18n.

### Task D: Tests

- Add regression tests for infer-kind coverage.
- Add presentation extraction test with synthetic PPTX payload.

### Task E: Packaging

- Electron:
  - add `electron/main.cjs`, `electron/preload.cjs`
  - add package scripts and builder config
- Tauri:
  - add `src-tauri` scaffold (`Cargo.toml`, `build.rs`, `src/main.rs`, `tauri.conf.json`)
  - add package scripts and required npm deps

### Task F: Verification + Archive

- Run structure/lint/test/build.
- Run electron/tauri packaging commands; if blocked, capture exact blocker.
- Update progress/evidence and move artifacts to completed.

## Small Reversible Patch Strategy

- Preserve current parser control flow and add new parser branch only.
- Keep packaging files isolated under `electron/` and `src-tauri/`.
- Avoid touching session/storage logic.

## Definition of Done

- More file types are readable without regressions.
- Electron and Tauri packaging workflows are configured and validated (or blockers clearly documented).
- v13 artifacts archived with evidence.
