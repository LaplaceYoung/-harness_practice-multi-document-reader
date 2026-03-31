# Multi-Document Reader v2 Execution Plan

## Goal

Ship structured text reading support (`json`, `toml`, plus config-family formats) in a verifiable harness loop.

## Parallel-agent split

1. Parser agent
   - Extend format inference and parsing pipeline.
   - Add structured view output for config files.
2. UI/UX agent
   - Update accepted file suffix list and user-visible support copy.
3. Harness-doc agent
   - Add v2 contract/plan/progress entries and feature tracking.

## Main-thread integration

1. Integrate parallel patches and resolve merge-level consistency.
2. Run lint/test/build gates.
3. Attempt browser smoke.
4. Record evidence and blockers in docs.

## Verification Evidence

- Lint/test/build command outputs.
- Smoke result or environment blocker details.
