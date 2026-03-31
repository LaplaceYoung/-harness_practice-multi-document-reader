# Contract: Focus Mode + Reading Scale v15

## Scope

- Add one-click focus reading mode (de-emphasize or hide non-reading chrome).
- Add reading typography presets (`S/M/L`) for long-session readability.
- Persist these UI preferences locally and keep existing runtime logic stable.

## Non-Goals

- No parser or file format behavior changes.
- No session/bookmark/search schema changes.
- No Electron/Tauri packaging modifications in this round.

## Deliverables

- UI preferences extension for `focusReading` and `readingScale`.
- Reader shell controls for focus mode and reading scale.
- Reader-focused style rules for focus mode and scale presets.
- Tests for preference parsing/persistence and UI behavior persistence.
- Harness artifacts update and archive.

## Verification

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1`
- `npm run lint`
- `npm.cmd run test`
- `npm.cmd run build`

## Evaluation Thresholds

- Focus mode visibly prioritizes reading area with one-click toggle.
- Reading scale presets alter typography/line length in reader content.
- Preferences survive remount via localStorage.
- Existing quality gates pass.

## Failure Conditions

- Focus mode does not materially change reading hierarchy.
- Reading scale control has no visual effect.
- Regressions in existing app behavior.
