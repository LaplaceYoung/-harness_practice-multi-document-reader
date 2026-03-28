---
name: harness-orchestrator
description: Use when running agent-first feature delivery that needs task decomposition, evidence gates, and end-to-end loop closure in a code repository.
---

# Harness Orchestrator

## Overview

Use this skill to drive a single feature/change through a controlled harness loop.

Core rule: no completion claim without executable evidence.

## Workflow

1. Define acceptance criteria in testable language.
2. Write or refresh an execution plan.
3. Split work into smallest reversible patches.
4. Run verification (`lint`, `test`, `build`, and/or smoke).
5. Record failures and feed constraints back into docs.
6. Repeat until all gates pass.

## Output Contract

Always produce:
- changed files,
- verification commands,
- observed outcomes,
- residual risk.

## Anti-Patterns

- Big-bang changes without checkpoints.
- “Looks good” without command evidence.
- Keeping new constraints only in chat, not in repo docs.
