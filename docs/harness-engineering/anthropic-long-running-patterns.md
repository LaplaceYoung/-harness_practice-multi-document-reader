# Anthropic Long-Running Harness Patterns

Source: Anthropic Engineering, "Harness design for long-running application development", published March 24, 2026.
Companion source: Anthropic Engineering, "Effective harnesses for long-running agents", published August 5, 2025.

## Patterns To Carry Into This Repository

1. Three-agent topology
   Split planner, generator, and evaluator. Planner expands a short prompt into a spec. Generator implements. Evaluator independently tests and grades.
2. File-based coordination
   Agents exchange state through files rather than relying on chat continuity alone. This makes handoff state explicit and durable.
3. Contract-first execution
   Before a build chunk starts, generator and evaluator agree on what will be built and how it will be verified.
4. Hard evaluation thresholds
   Quality dimensions are graded separately. Any dimension below threshold fails the chunk.
5. Adaptive context strategy
   Compaction is useful when the model remains coherent. Resets are required when context anxiety or degraded execution appears.
6. Evaluator skepticism
   The evaluator must be tuned against false positives. Default model behavior is too lenient for QA.
7. Initializer and coding split
   The first session should create reusable environment artifacts. Later sessions should focus on one incremental step at a time.
8. Feature list as JSON
   Track end-to-end requirements in structured JSON and restrict ordinary sessions to flipping pass status after verification.
9. Progress log plus git history
   Require each session to leave structured notes and a clean commit trail so the next fresh context can recover quickly.
10. Standard startup sequence
   New sessions should read progress, inspect git history, run init, and verify a basic smoke flow before new implementation.

## Repository Implications

- Keep product specs high-level and avoid premature low-level lock-in.
- Require contract files under `docs/contracts/` for substantial work.
- Require handoff artifacts under `docs/artifacts/` for long runs or resets.
- Keep evaluator criteria visible in repo config rather than hidden in prompts only.
- Add initializer-owned startup artifacts so coding sessions do not repeatedly rediscover how to run the project.
- Track feature status in JSON rather than mutable prose when possible.

## Notes

This repository does not assume Anthropic's exact SDK or stack. The transferable parts are the harness structure, artifact strategy, and evaluation discipline.
