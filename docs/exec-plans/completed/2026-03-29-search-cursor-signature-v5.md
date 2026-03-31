# Search Cursor Signature Isolation v5 Execution Plan

## Goal

Eliminate same-name cursor collision by migrating search cursor storage from doc-name keying to signature keying, while keeping legacy restore compatibility.

## Task Breakdown

### Task A: Session Cursor Key Helpers

- Add `buildSearchCursorKey`, `getSearchCursorIndex`, `migrateLegacySearchCursor` in `src/lib/session.ts`.
- Ensure helper behavior is deterministic and non-negative.

### Task B: App Integration

- Update `src/app.ts` cursor functions (`get/set/clear`) to use signature keys.
- Migrate legacy doc-name key on read.
- Cleanup legacy keys during write/close.

### Task C: Regression Tests + Harness Evidence

- Extend `tests/app-session.test.ts` for key build/read/migrate behavior.
- Run full verification gates.
- Update feature tracking and progress artifacts.

## Verification Gates

1. `powershell -ExecutionPolicy Bypass -File .\scripts\check-harness-structure.ps1`
2. `npm run lint`
3. `npm.cmd run test`
4. `npm.cmd run build`

## Definition of Done

- Cursor storage no longer relies on file name key only.
- Legacy key migration works and is covered by tests.
- Harness docs updated with evidence and artifacts moved to completed.
