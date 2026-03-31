# Contract: Query-Scoped Cursor Cap v8

## Scope

- Add a bounded-cap policy for query-scoped search cursor keys in session storage.
- Keep base cursor keys (doc-level) intact while evicting oldest query-scoped keys beyond cap.
- Apply cap during both runtime upsert and session restore.

## Non-Goals

- No backend persistence changes.
- No bookmark model changes.
- No UI redesign.

## Deliverables

- Session helper APIs for query-scoped key detection/capped upsert/cap enforcement.
- App integration to route cursor writes through capped helper.
- Regression tests for eviction behavior and base-key retention.
- Harness artifact and evidence updates.

## Verification

- `powershell -ExecutionPolicy Bypass -File .\scripts\check-harness-structure.ps1`
- `npm run lint`
- `npm.cmd run test`
- `npm.cmd run build`
- Browser smoke: generate many queries and verify scoped key count capped.

## Evaluation Thresholds

- Stability: long sessions do not grow query-scoped cursor keys unbounded.
- Compatibility: base cursor keys still work and remain untouched.
- Quality: lint/test/build all pass.

## Failure Conditions

- Query-scoped key count can grow indefinitely.
- Base keys are accidentally evicted.
- Search navigation regresses.

## Risks And Mitigations

- Risk: cap value too low may drop useful history.
  - Mitigation: keep configurable constant and document tradeoff.
- Risk: object key order assumptions for eviction.
  - Mitigation: centralize eviction logic and add deterministic tests.
