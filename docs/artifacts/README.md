# Artifacts

Artifacts store durable handoff state for long-running work.

## Use Cases

- Session reset handoff
- Generator to evaluator handoff
- Evaluator bug report handoff
- Recovery after interrupted runs

## Required Handoff Content

- Current state
- Completed work
- Remaining work
- Known failures
- Verification evidence
- Recommended next step
