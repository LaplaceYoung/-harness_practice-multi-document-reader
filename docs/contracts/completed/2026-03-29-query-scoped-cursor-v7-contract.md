# Contract: Query-Scoped Search Cursor v7

## Scope

- Extend search cursor persistence to be scoped by both document signature and query text.
- Restore hit index per `(doc, query)` tuple across tab switches and refresh.
- Keep backward compatibility with existing doc-level cursor keys.

## Non-Goals

- No backend sync.
- No bookmark model changes.
- No parser/path routing changes.

## Deliverables

- Session helper support for query-scoped cursor keys.
- App integration to read/write cursor using active query context.
- Regression tests for scoped key normalization and retrieval order.
- Harness tracking/evidence updates.

## Verification

- `powershell -ExecutionPolicy Bypass -File .\scripts\check-harness-structure.ps1`
- `npm run lint`
- `npm.cmd run test`
- `npm.cmd run build`
- Browser smoke: same doc with two queries preserves independent cursor positions.

## Evaluation Thresholds

- Functionality: cursor recall differentiates query text.
- Compatibility: previous doc-level cursor still readable.
- Stability: no regressions to search navigation/bookmark flow.

## Failure Conditions

- Query change overwrites previous query cursor for same doc.
- Refresh loses query-scoped cursor behavior.
- Search navigation crashes from invalid restored index.

## Risks And Mitigations

- Risk: cursor map grows with many distinct queries.
  - Mitigation: keep key format compact and support future cap policy.
- Risk: query normalization mismatch.
  - Mitigation: centralize normalization in helper.
