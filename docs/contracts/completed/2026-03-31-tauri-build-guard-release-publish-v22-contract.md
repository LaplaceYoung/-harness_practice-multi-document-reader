# Contract: Tauri Build Guard + Release Publish v22

## Scope

- Diagnose the current `tauri build` failure to root cause with executable evidence.
- Codify the failure mode in a repository-owned build guard instead of leaving it as chat-only tribal knowledge.
- Harden ignore rules and packaged smoke defaults so local build caches and machine-specific Tauri paths do not leak into Git or release scripts.
- Publish the repository state to the target GitHub remote and keep the Pages workflow in the pushed history.

## Non-Goals

- Do not bypass or reconfigure machine-level Windows application control policy.
- Do not claim Tauri packaging succeeds on this machine without fresh evidence.

## Deliverables

- `scripts/build-tauri-guard.mjs` wrapper for actionable `tauri build` failure reporting.
- Regression tests for policy-block detection and target-dir resolution.
- Updated `.gitignore` and packaged smoke script to avoid local artifact leakage and hard-coded single-machine assumptions.
- Updated release checklist and harness tracking artifacts with concrete status.
- GitHub remote configured and repository pushed.

## Verification

- `npm.cmd run test -- tests/build-tauri-guard.test.ts`
- `npm run lint`
- `npm.cmd run test`
- `npm.cmd run build`
- `npm run smoke:pages`
- `npm.cmd run build:electron`
- `npm.cmd run build:tauri`
- `git push -u origin main`

## Evaluation Thresholds

- `build:tauri` failures surface an explicit environment-policy diagnosis when blocked by `os error 4551`.
- Local target caches used during investigation stay ignored by Git.
- Packaged smoke script can discover repo-local Tauri artifacts when present.
- Remote repository contains the Pages workflow and current documentation.

## Failure Conditions

- Tauri still fails with opaque output and no actionable guidance.
- Local target/build artifacts remain easy to stage accidentally.
- Repo is still only local and not pushed to the requested remote.
