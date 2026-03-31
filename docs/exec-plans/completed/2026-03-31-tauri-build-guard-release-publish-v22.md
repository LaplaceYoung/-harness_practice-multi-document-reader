# Tauri Build Guard + Release Publish v22

## Goal

Close the release loop honestly: diagnose the current Tauri packaging blocker, encode it in repo scripts/docs, and publish the repository state to GitHub without leaking local build garbage.

## Task Breakdown

### Task 1: Tauri Packaging Investigation

Ownership:
- `package.json`
- `scripts/build-tauri-guard.mjs`
- `tests/build-tauri-guard.test.ts`

Expected output:
- Root-cause diagnosis for the current `tauri build` failure.
- Repo-owned build wrapper that preserves actionable error context.

### Task 2: Release Hygiene

Ownership:
- `.gitignore`
- `scripts/packaged-smoke-test.ps1`
- `docs/runbooks/release-checklist.md`

Expected output:
- Local build caches ignored.
- Smoke script prefers repo-local artifacts and degrades safely.
- Release runbook includes GitHub/Pages and Tauri blocker checks.

### Task 3: Harness Tracking And Publication

Ownership:
- `docs/contracts/feature-list.json`
- `docs/artifacts/progress-log.md`
- `docs/contracts/completed/2026-03-31-tauri-build-guard-release-publish-v22-contract.md`
- `docs/exec-plans/completed/2026-03-31-tauri-build-guard-release-publish-v22.md`

Expected output:
- Progress log and feature list reflect the current truth, including residual risk.
- GitHub remote is configured and `main` is pushed.

## Verification Gates

- `npm.cmd run test -- tests/build-tauri-guard.test.ts`
- `npm run lint`
- `npm.cmd run test`
- `npm.cmd run build`
- `npm run smoke:pages`
- `npm.cmd run build:electron`
- `npm.cmd run build:tauri`
- `git push -u origin main`

## Definition Of Done

- Tauri packaging status is explicit and reproducible.
- Release artifacts/scripts no longer depend on hidden machine-specific assumptions.
- Repository state is published to the requested GitHub remote.
