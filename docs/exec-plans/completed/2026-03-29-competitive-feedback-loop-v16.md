# Competitive Search + Subagent Feedback Loop v16 Execution Plan

## Goal

Produce an evidence-backed competitor research update and establish a durable multi-agent verification loop for subsequent product iterations.

## Tasks

### Task A: Search-Layer Evidence Refresh

- Collect official sources for Adobe/Foxit/Sumatra/Okular/Zotero/PDFgear.
- Extract only verifiable UI/function facts relevant to lightweight reading workflows.
- Distinguish facts from inferred product implications.

### Task B: Dual-Subagent Review

- Subagent A: baseline gap audit from current app capabilities.
- Subagent B: adversarial challenge to A (over/under-prioritization, feasibility within one week).
- Merge both outputs into a single prioritized backlog.

### Task C: Priority Synthesis

- Produce P0/P1/P2 roadmap with explicit rationale.
- Keep P0 constrained to one-week deliverables and user-visible value.
- Name concrete v17 candidate tracks.

### Task D: Harness Feedback Loop Hardening

- Update `docs/runbooks/competitive-tracking.md` with mandatory dual-subagent gate.
- Update monthly review template to include subagent IDs, verdict, and rejection criteria.

### Task E: Tracking Closure

- Add v16 pass entry in `docs/contracts/feature-list.json`.
- Append v16 completion evidence to `docs/artifacts/progress-log.md`.
- Keep artifacts under `completed/` for this finished sprint.

## Small Reversible Patch Strategy

- Restrict edits to docs and tracking artifacts only.
- No source-code or parser behavior changes.

## Definition of Done

- v16 report is published with official-source links.
- Two subagent conclusions are integrated and conflict-resolved.
- Runbook/template enforce a repeatable review loop.
- Structure check passes and tracking files are synchronized.
