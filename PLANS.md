# PLANS.md

## Plan Policy

- Small changes: short inline checklist in PR.
- Medium/large changes: create plan in `docs/exec-plans/active/`.
- On completion: move plan to `docs/exec-plans/completed/` with evidence.
- For long-running or multi-hour work, add a contract in `docs/contracts/active/` before implementation starts.
- If execution requires a session reset or agent handoff, write a handoff artifact in `docs/artifacts/`.

## Plan Template

- Goal
- Scope and non-goals
- Risks
- Task breakdown
- Verification commands and expected outcomes

## Long-Running Harness Additions

- Initializer sets up reusable startup and testing artifacts once.
- Planner expands a short prompt into a high-level spec.
- Generator proposes a contract for the current build chunk.
- Evaluator reviews the contract before implementation and grades the result after implementation.
- A failed evaluator threshold sends work back for another build pass.
- Progress must be logged at the end of each bounded session.
