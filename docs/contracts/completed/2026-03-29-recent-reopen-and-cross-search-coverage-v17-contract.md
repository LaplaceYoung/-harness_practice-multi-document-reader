# Contract: Recent Reopen + Cross-Search Coverage v17

## Scope

- Build Recent Files reopen loop with desktop runtime support (Electron first) and graceful browser fallback.
- Add cross-document search coverage visibility (`indexed x/y`) to reduce silent miss perception.
- Deliver through parallel subagent execution with explicit ownership boundaries.

## Non-Goals

- No annotation/highlight model in this sprint.
- No thumbnail sidebar in this sprint.
- No full PDF parsing pipeline redesign in this sprint.

## Deliverables

- Recent metadata path support and desktop bridge for reopening files.
- Electron IPC file read path for secure local-file reopen.
- Search coverage UI indicator and i18n copy.
- Tests for recent reopen/session compatibility and cross-search coverage behavior.
- Updated harness artifacts and verification evidence.

## Verification

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1`
- `npm run lint`
- `npm.cmd run test`
- `npm.cmd run build`
- `npm.cmd run build:electron`

## Evaluation Thresholds

- User can click recent item after reload and reopen in Electron runtime.
- Missing/moved path yields explicit error feedback without crash.
- Cross-search panel displays coverage ratio (`indexed x/y`) when query exists.
- Existing open/switch/search/bookmark/focus/scale flows remain stable.

## Failure Conditions

- Recent reopen only works for already-open tabs (no true reopen).
- Coverage indicator absent or misleading for unparsed docs.
- Regressions in existing search navigation/bookmark behavior.

## Risks And Unknowns

- Browser sandbox cannot reopen local files from stored path by default.
- Desktop runtime API differences (Electron vs Tauri) may require phased rollout.
