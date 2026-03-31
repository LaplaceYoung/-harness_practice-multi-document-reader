# Desktop Open Reliability + White Screen Guard v20 Execution Plan

## Goal

Resolve user-reported packaged runtime issues: white screen on startup and file-open failure.

## Task Breakdown

### Task 1: Electron Desktop Bridge Extension

Ownership:
- `electron/main.cjs`
- `electron/preload.cjs`

Expected output:
- Add `desktop:pickFiles` IPC handler with native `showOpenDialog`.
- Return full payload (name/path/mime/mtime/bytes) for each selected file.
- Enable PDF plugin capability in BrowserWindow webPreferences.

### Task 2: Frontend Open Flow Integration

Ownership:
- `src/lib/desktop-bridge.ts`
- `src/types.d.ts`
- `src/app.ts`

Expected output:
- Expose `pickFiles()` desktop bridge API.
- Open button prefers native desktop picker when bridge available.
- Preserve input fallback for browser/Tauri runtime.
- Keep recent reopen flow intact.

### Task 3: White Screen Guard + Regression Coverage

Ownership:
- `src/main.ts`
- `src/styles.css`
- `tests/recent-reopen.test.ts`
- `tests/app-recent-reopen.test.ts`
- `tests/app-desktop-picker.test.ts`

Expected output:
- Bootstrap guard renders explicit startup error panel.
- Add/extend tests for desktop picker and payload normalization.

## Verification Gates

- `npm run lint`
- `npm.cmd run test`
- `npm.cmd run build`
- `npm.cmd run build:electron`
- `npm run smoke:packaged:quick`
- `npm.cmd run build:tauri`

## Definition of Done

- White-screen startup regression guarded with visible failure UI.
- Desktop packaged open-file action reliable via native picker.
- All verification gates pass and artifacts are recorded.
