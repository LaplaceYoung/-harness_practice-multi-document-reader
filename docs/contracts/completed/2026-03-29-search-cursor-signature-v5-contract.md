# Contract: Search Cursor Signature Isolation v5

## Scope

- Switch search cursor storage key from plain file name to stable file signature (`name|size|lastModified`).
- Keep backward compatibility for old sessions by migrating legacy doc-name cursor keys.
- Preserve existing search/bookmark UX and session persistence behavior.

## Non-Goals

- No cloud session sync.
- No bookmark key migration in this sprint.
- No parser or UI redesign.

## Deliverables

- Session-layer cursor key helpers (build/read/migrate).
- App-level cursor read/write/cleanup updated to signature key path.
- Regression tests for key generation, fallback, and migration.
- Harness evidence updates.

## Verification

- `powershell -ExecutionPolicy Bypass -File .\scripts\check-harness-structure.ps1`
- `npm run lint`
- `npm.cmd run test`
- `npm.cmd run build`
- Browser smoke: same-name risk path no longer shares cursor by file name (validated via signature-key behavior and legacy migration path).

## Evaluation Thresholds

- Functionality: cursor isolation no longer depends on file name only.
- Compatibility: old doc-name key can still restore once then migrate.
- Quality: lint/test/build all green.

## Failure Conditions

- Cursor values still keyed only by file name.
- Legacy session payload breaks restore flow.
- Search navigation regresses.

## Risks And Mitigations

- Risk: legacy migration may leave stale keys.
  - Mitigation: migrate-on-read and cleanup-on-write/close.
- Risk: signature key mismatch from inconsistent formatting.
  - Mitigation: centralize key builder in session helper.
