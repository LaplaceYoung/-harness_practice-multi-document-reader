# Reading Area Priority v14 Execution Plan

## Goal

Make reading region the main area through layout and visual hierarchy refinements, with minimal reversible CSS-focused change.

## Tasks

### Task A: Reader-First Spatial Layout

- Reduce sidebar relative width on desktop.
- Increase reader area available width and vertical breathing room.
- Ensure mobile keeps quick access without letting side panel dominate.

### Task B: Visual Hierarchy Refinement

- De-emphasize chrome sections (top/story/sidebar) contrast and density.
- Increase reader body and prose emphasis with cleaner background contrast.
- Improve reading ergonomics for long text (line length, spacing, padding).

### Task C: Responsive/Polish

- Tune breakpoints to preserve reader-first feeling across 1080px and 720px bands.
- Keep interactions and existing element structure unchanged.

### Task D: Verification + Archive

- Run structure/lint/test/build.
- Update feature-list and progress-log with evidence.
- Move v14 contract/plan from `active` to `completed`.

## Small Reversible Patch Strategy

- Prefer CSS-only changes in `src/styles.css`.
- Avoid touching parser/session/runtime logic.

## Definition of Done

- Reader area clearly dominates workspace composition.
- Existing behavior remains stable.
- Quality gates pass and harness docs are updated.
