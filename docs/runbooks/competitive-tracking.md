# Competitive Tracking Runbook

## Goal

Run a repeatable monthly competitor scan that is evidence-based and directly convertible into execution tasks.

## Inputs

- Previous monthly review file under `docs/artifacts/`
- Current month scope (products to track)
- Template: `docs/artifacts/templates/competitive-monthly-review.md`

## Source Priority（来源优先级）

1. Official product pages (features, plans, platform support)
2. Official changelog/release notes
3. Official docs/help center
4. Vendor-authored blog/newsroom
5. Third-party sources (only as supplementary, must be labeled)

## Cadence（节奏）

- Frequency: Monthly
- Preferred window: first 3 business days of each month
- Cutoff rule: only include changes published before review date 23:59 local time

## Monthly Procedure

1. Create a new artifact from template.
   - File name: `docs/artifacts/YYYY-MM-competitive-review.md`

2. Collect evidence from official sources.
   - Site, changelog, pricing, docs/help center.
   - Record absolute URLs in the artifact.

3. Fill feature/pricing/platform diffs.
   - Compare with previous month line-by-line.
   - Mark "no change" explicitly where relevant.

4. Run dual-subagent review.
   - Subagent A (`baseline`): summarize capability deltas and user impact.
   - Subagent B (`challenge`): challenge A for feasibility/risk and propose alternatives.
   - Record both subagent IDs and key disagreements.

5. Merge findings into decisions.
   - For each meaningful change, define owner and due date.
   - Link the decision to a contract/plan/ticket path.
   - If A/B conflict, document final arbitration rationale.

6. Convert into harness tasks.
   - If implementation is needed, create/refresh active contract and plan.
   - Add/update `docs/contracts/feature-list.json` entries.

7. Verification gate.
   - Confirm all major claims include evidence URLs.
   - Confirm every non-trivial decision has owner + due date.
   - Confirm subagent challenge loop is complete (A + B + arbitration).

## Evidence Standard（证据标准）

- Every claim in changed rows must include at least one URL.
- Prefer permanent URLs to release notes/docs pages over transient marketing pages.
- If a claim is inferred, mark it as inferred and state why.

## Subagent Gate（强制）

- Gate G1: baseline report exists and maps to current product state.
- Gate G2: challenge report exists and includes at least one rejected/adjusted item.
- Gate G3: final plan lists explicit P0/P1/P2 with acceptance criteria.
- Gate G4: regression command baseline is pre-declared for next implementation sprint.

## Quality Bar

A monthly review is valid only if:

- Every claim in the "changed" sections has at least one evidence URL.
- Decision log has explicit owner and due date.
- Follow-up work is represented in contract/plan/feature tracking files.
- Dual-subagent review is recorded with IDs and final arbitration.

## Failure Modes And Prevention

- Failure: conclusions without sources.
  - Prevention: reject incomplete rows missing evidence URL.

- Failure: documented insights with no execution linkage.
  - Prevention: require linked contract/plan/ticket in decision log.

- Failure: monthly drift (process skipped).
  - Prevention: create recurring calendar reminder and keep latest artifact index in `docs/artifacts/`.

- Failure: single-agent bias in prioritization.
  - Prevention: enforce baseline/challenge pair and require explicit arbitration note.
