# Query-Scoped Search Cursor v7 Execution Plan

## Goal

Persist and restore search cursor by `(document signature, query)` so users can switch queries without losing per-query navigation state.

## Tasks

### Task A: Tracking + Harness Entry

- Add v7 in-progress entry to `docs/contracts/feature-list.json`.
- Keep active contract/plan evidence paths until completion.

### Task B: TDD (Red First)

- Add failing tests for query-scoped key behavior and retrieval precedence.
- Confirm failures before implementation.

### Task C: Implementation

- Add query-scoped key helper(s) in `src/lib/session.ts`.
- Update app cursor read/write/clear flow in `src/app.ts` to include active query context.
- Preserve fallback for pre-v7 data.

### Task D: Verification + Archive

- Run structure/lint/test/build.
- Browser smoke with two queries on same doc.
- Update progress/evidence and move v7 artifacts to `completed/`.

## Verification Gates

1. `powershell -ExecutionPolicy Bypass -File .\scripts\check-harness-structure.ps1`
2. `npm run lint`
3. `npm.cmd run test`
4. `npm.cmd run build`
5. Browser smoke validating per-query cursor recall.

## Definition of Done

- Cursor is query-scoped per document.
- Legacy cursor keys remain readable.
- Quality gates pass and artifacts are archived with evidence.
