# AGENTS.md

## Mission

Build reliable software with agents by engineering constraints, context, and feedback loops.

## Harness Principles

1. Human steers, agent executes.
2. Treat repo as source of truth (not chat memory).
3. Keep context small and navigable.
4. Always close the loop with executable verification.
5. Continuously clean entropy (code and docs).

## Working Loop

1. Read this file and relevant docs map.
2. Read the latest progress artifact, feature list, and recent git history.
3. Draft/refresh execution plan in `docs/exec-plans/`.
4. Implement one bounded feature chunk with the smallest reversible patch.
5. Verify locally (tests/lint/build/smoke and end-to-end when applicable).
6. Write structured progress updates and update docs if behavior or contract changed.

## Context Map

- Architecture: `ARCHITECTURE.md`
- Design principles: `DESIGN.md`
- Reliability/security/quality: `RELIABILITY.md`, `SECURITY.md`, `QUALITY_SCORE.md`
- Harness method: `docs/harness-engineering/definition-process-practice.md`
- Design docs: `docs/design-docs/`
- Contracts: `docs/contracts/`
- Handoff artifacts: `docs/artifacts/`
- Session startup/runbooks: `docs/runbooks/`
- Product specs: `docs/product-specs/`
- Plans: `docs/exec-plans/` (active/completed + tech debt tracker)
- Runbooks: `docs/runbooks/`
- MCP templates: `mcp/servers.example.toml`
- Project harness config: `.codex/harness.config.toml`
- Skills:
  - `.codex/skills/harness-orchestrator/SKILL.md`
  - `.codex/skills/harness-pr-review/SKILL.md`
  - `.codex/skills/harness-garbage-collector/SKILL.md`

## Guardrails

- Do not claim fixed without verifiable evidence.
- Prefer small and reversible changes near runtime-critical files.
- If a failure repeats, codify prevention in docs/skill/check.
- Keep AGENTS.md short; move details to docs.
- Work one feature at a time from the feature list.
- Do not mark a feature as passing without end-to-end verification.

## Definition Snapshot

Harness Engineering: design and operate the system around coding agents so outputs are reliable, testable, and maintainable over time.

It includes:
- context architecture,
- execution constraints,
- observability and evals,
- entropy management.
