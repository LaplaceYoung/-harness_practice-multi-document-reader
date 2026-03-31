# Contract: Competitive Search + Subagent Feedback Loop v16

## Scope

- Use official-source search to refresh competitor UI/function evidence.
- Run dual-subagent review (baseline + challenge) and merge into one prioritized optimization proposal.
- Convert conclusions into a reusable harness feedback loop (implement -> subagent verify -> regression gate).

## Non-Goals

- No runtime parser refactor in this sprint.
- No UI feature implementation in this sprint.
- No packaging pipeline changes.

## Deliverables

- Competitive research artifact with evidence URLs and inference labels.
- Completed contract and execution plan for v16.
- Runbook/template updates for mandatory subagent review loop.
- Feature tracking and progress-log updates with verification evidence.

## Verification

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1`
- Manual evidence audit:
  - all key claims in v16 report have official-source URLs
  - both subagent outputs are reflected in final prioritization

## Evaluation Thresholds

- Evidence-first: all high-impact conclusions are source-backed.
- Loop-ready: next iteration can execute directly from v16 outputs.
- Harness-consistent: contract/plan/runbook/feature-list/progress-log all updated.

## Failure Conditions

- Priority recommendations without source evidence.
- Missing subagent challenge step in loop design.
- No traceable linkage from research output to next executable tasks.

## Risks And Unknowns

- Competitor feature wording can change by region/release cadence.
- Some roadmap priorities remain inference from public documentation, not internal telemetry.
