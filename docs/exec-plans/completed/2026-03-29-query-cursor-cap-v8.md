# Query-Scoped Cursor Cap v8 Execution Plan

## Goal

Bound query-scoped cursor growth in long sessions by evicting oldest scoped keys while preserving base cursor keys.

## Tasks

### Task A: Tracking

- Add v8 in-progress entry to `docs/contracts/feature-list.json`.

### Task B: TDD

- Add failing tests for:
  - capped upsert keeps latest scoped keys only
  - base keys are retained during eviction
  - restore path also enforces cap

### Task C: Implementation

- Add cursor-cap helpers in `src/lib/session.ts`.
- Update app cursor write path in `src/app.ts` to use capped upsert helper.

### Task D: Verification + Archive

- Run structure/lint/test/build.
- Browser smoke with many query updates to verify cap.
- Update progress/evidence and move v8 artifacts to `completed/`.

## Verification Gates

1. `powershell -ExecutionPolicy Bypass -File .\scripts\check-harness-structure.ps1`
2. `npm run lint`
3. `npm.cmd run test`
4. `npm.cmd run build`
5. Browser smoke verifies scoped key count <= cap.

## Definition of Done

- Scoped cursor keys are capped deterministically.
- Base cursor keys are preserved.
- Full quality gates pass and harness artifacts are archived.
