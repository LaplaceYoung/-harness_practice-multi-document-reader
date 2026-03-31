# Search Persistence + Stress v4 Execution Plan

## Goal

Deliver one bounded chunk: per-document search hit cursor persistence plus 20+ doc stress coverage, verified by harness quality gates.

## Task Allocation (Main Agent -> Workers)

### Task A: Per-Doc Search Cursor Persistence

- Owner: Worker A
- Scope:
  - Extend session skeleton schema to store `searchCursorByDoc`.
  - Restore cursor for each document on switch and refresh.
  - Clamp cursor against current hit count to prevent invalid navigation.
- Expected files:
  - `src/lib/session.ts`
  - `src/app.ts`
  - `tests/app-session.test.ts`

### Task B: Cross-Doc Search Stress Coverage

- Owner: Worker B
- Scope:
  - Add deterministic test with >=20 generated docs.
  - Validate correctness and provide lightweight latency signal.
- Expected files:
  - `tests/search-stress.test.ts`
  - optional `package.json` script (only if required)

### Task C: Integration + Harness Evidence

- Owner: Main Agent
- Scope:
  - Integrate worker outputs and resolve conflicts.
  - Run structure/lint/test/build and browser smoke.
  - Update `feature-list.json`, `progress-log.md`, and move plan/contract to `completed/` if passing.

## Verification Gates

1. `powershell -ExecutionPolicy Bypass -File .\scripts\check-harness-structure.ps1`
2. `npm run lint`
3. `npm.cmd run test`
4. `npm.cmd run build`
5. Playwright smoke for search cursor persistence across doc switch + refresh

## Definition of Done

- Session schema carries per-doc search cursor and remains backward compatible.
- App restores each document's latest search cursor position.
- Stress test for >=20 docs passes reliably.
- Harness artifacts updated with concrete verification evidence.
