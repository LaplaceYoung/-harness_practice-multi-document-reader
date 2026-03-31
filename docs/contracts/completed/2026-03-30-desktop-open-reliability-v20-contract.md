# Contract: Desktop Open Reliability + White Screen Guard v20

## Scope

- Fix desktop packaged app startup/open reliability issues reported by user (white screen + cannot open files).
- Add desktop-native file picking path for Electron runtime.
- Add startup failure guard UI to avoid opaque white screen.

## Non-Goals

- No redesign of parser architecture.
- No removal of browser input-based file open fallback.
- No cloud/open-url workflow in this patch.

## Deliverables

- Electron IPC `desktop:pickFiles` with batch payload bridge.
- Renderer integration: open button prefers desktop picker when bridge is available.
- BrowserWindow PDF plugin capability enabled for embedded PDF viewer path.
- Startup boot failure panel in renderer with explicit error details.
- Regression tests for desktop picker bridge + app integration.

## Verification

- `npm run lint`
- `npm.cmd run test`
- `npm.cmd run build`
- `npm.cmd run build:electron`
- `npm run smoke:packaged:quick`
- `npm.cmd run build:tauri`

## Evaluation Thresholds

- Packaged Electron app can open files through native dialog reliably.
- Startup failure no longer manifests as silent white screen (shows actionable error surface).
- Existing recent-file reopen flow remains functional.
- All quality gates pass.

## Failure Conditions

- Open button still depends exclusively on browser input in desktop runtime.
- Startup crash still yields blank white window without diagnostics.
- Regression in recent reopen/session logic.
