# Contract: Reading Area Priority v14

## Scope

- Optimize interface layout so the reading pane is the primary visual and spatial focus.
- Keep current parsing/session/search/bookmark behavior unchanged.
- Preserve Anthropic-inspired calm visual direction while reducing non-reading noise.

## Non-Goals

- No parser pipeline changes.
- No storage schema changes.
- No feature removals in library/search/bookmark flows.

## Deliverables

- Reader-first layout update in `src/styles.css`.
- Reading container emphasis and better long-document ergonomics.
- Responsive adjustments that keep reader dominance on desktop and mobile.
- Harness artifact updates (feature list + progress log + plan/contract archive).

## Verification

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1`
- `npm run lint`
- `npm.cmd run test`
- `npm.cmd run build`

## Evaluation Thresholds

- Reading pane occupies dominant width on desktop.
- Reader body has clearer contrast/focus than side areas.
- Sidebar remains usable but visually secondary.
- All quality gates pass.

## Failure Conditions

- Reader area remains visually equal/subordinate to sidebar.
- Regressions in app behavior or build pipeline.
