# Bookmark Signature Isolation v6 Execution Plan

## Goal

Eliminate bookmark collisions for same-name files by migrating bookmark grouping from doc-name keys to signature keys with backward compatibility.

## Tasks

### Task A: Contract + Tracking

- Add v6 entry to `docs/contracts/feature-list.json` as in-progress.
- Keep active contract/plan paths as evidence until verification passes.

### Task B: TDD for Bookmark Keying Helpers

- Add failing tests for:
  - bookmark group retrieval priority (signature first, fallback legacy)
  - legacy bookmark group migration semantics
- Verify tests fail for missing functionality.

### Task C: Implement Session + App Integration

- Add bookmark migration/retrieval helpers in `src/lib/session.ts`.
- Update bookmark flows in `src/app.ts` to use signature keys:
  - render active bookmarks
  - add/jump/delete bookmark
  - migrate legacy group on doc activation
  - cleanup legacy key on write

### Task D: Verification + Archive

- Run structure/lint/test/build.
- Run browser smoke for same-name bookmark isolation.
- Update `feature-list.json` and `progress-log.md` with evidence.
- Move v6 contract/plan from `active/` to `completed/`.

## Verification Gates

1. `powershell -ExecutionPolicy Bypass -File .\scripts\check-harness-structure.ps1`
2. `npm run lint`
3. `npm.cmd run test`
4. `npm.cmd run build`
5. Browser smoke with two same-name files showing isolated bookmarks.

## Definition of Done

- Bookmark grouping no longer relies on file name alone.
- Legacy name-keyed groups migrate on access and remain usable.
- Full quality gates pass and artifacts are archived with evidence.
