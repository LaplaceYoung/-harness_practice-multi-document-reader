# ARCHITECTURE.md

## System Intent

This repository is optimized for agent-first software delivery. Humans define goals and constraints; agents execute changes under verification gates.

## Harness Topology

The default long-running harness follows a three-agent split:

0. Initializer
   Runs only on first setup or when re-bootstrap is needed. It creates the reusable execution environment for later sessions.
1. Planner
   Expands a short user prompt into a product spec and high-level technical direction.
2. Generator
   Builds the application in bounded chunks against an agreed contract.
3. Evaluator
   Independently tests the running application and grades outcomes against explicit criteria.

This split exists because generator self-evaluation is not reliable enough to be the final quality gate.
The initializer exists because long-running work degrades quickly if each fresh session has to rediscover how to run and test the app.

## Core Layers

1. `AGENTS.md`
   Session entrypoint and navigation map.
2. `docs/`
   Source-of-truth knowledge base and plans.
3. `.codex/skills/`
   Reusable execution and review behaviors.
4. `mcp/`
   MCP server templates and local environment setup.
5. `scripts/`
   Automation for repeatable setup and checks.

## Long-Running Execution Model

- Product intent starts in `docs/product-specs/`.
- Initial environment bootstrap is captured by `scripts/init.example.sh` and progress conventions.
- Feature completeness is tracked in `docs/contracts/feature-list.json`.
- Execution contracts live in `docs/contracts/`.
- Cross-session or cross-agent state is persisted in `docs/artifacts/`.
- Verification evidence and plans live in `docs/exec-plans/` and `docs/runbooks/`.

File-based handoff is intentional. It keeps state inspectable, versionable, and resilient to session resets.

## Context Strategy

- Default: use compaction when the active agent remains coherent.
- Escalate to reset when context anxiety, premature wrap-up, or loss of coherence appears.
- Any reset must be accompanied by a handoff artifact that records current state, remaining work, failures, and evidence.

## Evaluation Model

Evaluator judgments are grounded in explicit criteria rather than informal approval. Current standard dimensions are:

- Product depth
- Functionality
- Visual design
- Code quality

## Session Boot Sequence

Each fresh coding session should do the same bounded startup routine:

1. Confirm workspace location.
2. Read recent progress log and git history.
3. Read the feature list and pick one failing item.
4. Run the init script or equivalent bootstrap.
5. Execute a basic end-to-end smoke test before implementing new work.

This sequence exists to catch broken state before new changes compound it.

## Architectural Constraints

- Keep AGENTS concise; move detail into docs.
- Every behavior-changing change must update docs.
- Verify before completion claims.
- Keep changes small, reversible, and reviewable.
- Use contracts to bridge high-level specs and testable implementation.
- Use file artifacts for cross-agent communication during long runs.
- Keep evaluator independent and skeptical by design.
