# Contract: Bookmark Signature Isolation v6

## Scope

- Switch bookmark grouping key from file name to signature key (`name|size|lastModified`).
- Preserve backward compatibility by migrating legacy name-keyed bookmark groups on read.
- Keep existing bookmark UX (add/jump/delete, session persistence) unchanged.

## Non-Goals

- No bookmark schema redesign beyond group keying.
- No cloud sync or backend changes.
- No parser/search behavior changes outside bookmark key isolation.

## Deliverables

- Session helper support for bookmark legacy-group migration.
- App integration to read/write bookmarks with signature key.
- Regression tests for bookmark group migration and retrieval behavior.
- Harness tracking and progress evidence.

## Verification

- `powershell -ExecutionPolicy Bypass -File .\scripts\check-harness-structure.ps1`
- `npm run lint`
- `npm.cmd run test`
- `npm.cmd run build`
- Browser smoke: same-name files produce isolated bookmark groups and signature keys in localStorage.

## Evaluation Thresholds

- Functionality: bookmarks are isolated for same-name files with different size/mtime.
- Compatibility: old name-keyed bookmark groups still load and migrate.
- Quality: lint/test/build all pass.

## Failure Conditions

- Bookmarks still collide by file name.
- Legacy bookmark groups become inaccessible.
- Bookmark add/jump/delete regressions.

## Risks And Mitigations

- Risk: migration may duplicate/overwrite groups.
  - Mitigation: migrate only when signature key absent; single-source move semantics.
- Risk: old and new key coexist forever.
  - Mitigation: cleanup legacy key on write path.
