# RELIABILITY.md

## Reliability Rules

- Detect failures early via local smoke checks.
- Fail fast on missing configuration.
- Keep recovery steps documented in runbooks.
- Use a separate evaluator for QA on long-running work.
- Prefer explicit handoff artifacts over relying on conversation memory.

## Context Management Policy

- Use compaction when the active agent remains coherent and continues making progress.
- Use reset when the agent starts wrapping up prematurely, loses coherence, or accumulates too much irrelevant context.
- A reset without a handoff artifact is not valid operationally.

## Long-Running Failure Modes

- One-shotting too much scope in a single session
- Declaring project completion too early
- Marking features done without end-to-end testing
- Spending too much time rediscovering how to run the app

Repository countermeasures:

- A feature list with explicit failing items
- A reusable init script
- A progress log and recent git history review
- Mandatory basic smoke testing before new implementation

## Required Evidence Before "Fixed"

- Reproduction command/log
- Fix validation command/log
- Regression check command/log
