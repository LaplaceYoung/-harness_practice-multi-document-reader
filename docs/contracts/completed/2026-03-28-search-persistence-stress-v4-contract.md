# Contract: Search Persistence + Stress v4

## Scope

- Persist per-document search hit cursor in local session state.
- Restore each document's last hit position after document switch and page refresh.
- Add deterministic cross-document search stress test covering 20+ documents.

## Non-Goals

- No cloud sync or file-content persistence beyond existing metadata skeleton.
- No parser feature expansion in this sprint.
- No redesign of the search UI interaction model.

## Deliverables

- Search cursor persistence integrated in app state and session schema.
- Backward-compatible session parsing for old payloads.
- Stress test artifact for 20+ docs using current search index.
- Feature tracking and progress log evidence updates.

## Verification

- `powershell -ExecutionPolicy Bypass -File .\scripts\check-harness-structure.ps1`
- `npm run lint`
- `npm.cmd run test`
- `npm.cmd run build`
- Browser smoke: open 3 docs, search keyword, move hit cursor, switch docs, refresh page, verify per-doc hit cursor restores.

## Evaluation Thresholds

- Product depth: search persistence works across docs and refresh with no regression to bookmarks.
- Functionality: hit index is safely clamped when hit count changes.
- Code quality: strict TS/lint/tests pass.
- Stability: stress test remains deterministic and fast enough for CI usage.

## Failure Conditions

- Active document hit position is lost on document switch or refresh.
- Search navigation crashes when restored index exceeds hit count.
- Stress test is flaky or non-deterministic.

## Risks And Mitigations

- Risk: timing-based benchmark thresholds may be flaky across environments.
  - Mitigation: use generous perf guard and keep deterministic data.
- Risk: schema change breaks existing session restore.
  - Mitigation: keep parser backward-compatible with safe defaults.
