# Contract: More Formats + Dual Packaging v13

## Scope

- Expand readable file types with additive parser routing while preserving existing logic readability.
- Add Electron and Tauri packaging scaffolds and build scripts.
- Keep current session/search/bookmark runtime behavior unchanged.

## Non-Goals

- No backend service introduction.
- No destructive refactor of parser core flow.
- No removal of existing build/test scripts.

## Deliverables

- New format support additions (including presentation files via PPTX text extraction and broader text/code suffixes).
- Updated accepted extension list in file picker.
- Electron runtime scaffold (`electron/`) + package scripts.
- Tauri runtime scaffold (`src-tauri/`) + package scripts.
- Tests for new format inference and presentation extraction path.
- Harness evidence updates and artifact archive.

## Verification

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1`
- `npm run lint`
- `npm.cmd run test`
- `npm.cmd run build`
- `npm.cmd run build:electron` (or equivalent)
- `npm.cmd run tauri:build` (or document blocker if toolchain unavailable)

## Evaluation Thresholds

- Existing parsing behavior remains stable.
- Additional formats are accepted and rendered via structured or safe fallback paths.
- Electron/Tauri packaging commands are present and executable in configured environments.
- Quality gates pass.

## Failure Conditions

- Regressions in existing parsers.
- New formats crash parse flow.
- Packaging setup breaks web build pipeline.

## Risks And Mitigations

- Risk: introducing heavy parser dependencies increases startup cost.
  - Mitigation: lazy-load parsing libs via dynamic import.
- Risk: desktop packaging requires OS toolchains not always present.
  - Mitigation: codify scripts/config and report exact environment blockers during verification.
