---
name: harness-pr-review
description: Use when reviewing agent-generated pull requests with priority on behavior regressions, reliability risks, and missing verification coverage.
---

# Harness PR Review

## Review Priority

1. Behavioral regressions against acceptance criteria.
2. Runtime safety and failure handling.
3. Missing or weak tests.
4. Documentation drift.

## Required Review Artifacts

- Repro command for each finding.
- Exact file and line reference.
- Severity label (`P0` to `P3`).
- Proposed fix direction.

## Merge Gate

Do not approve if any of these is true:
- no reproducible verification,
- critical path untested,
- docs and code conflict on contract.
