---
name: harness-garbage-collector
description: Use when agent-generated codebases start drifting in style, architecture, or documentation freshness and need continuous cleanup.
---

# Harness Garbage Collector

## Objective

Continuously reduce entropy introduced by high-throughput agent changes.

## Cleanup Loop

1. Detect drift patterns (duplicate utils, stale docs, dead code, inconsistent APIs).
2. Group into small refactor PRs.
3. Run full verification gates.
4. Update docs/rules to prevent recurrence.

## Golden Rules

- Prefer shared typed utilities over ad-hoc helpers.
- Remove dead branches quickly.
- Keep docs index and architecture map fresh.
- Encode new guardrails in repo, not only in reviewer memory.
