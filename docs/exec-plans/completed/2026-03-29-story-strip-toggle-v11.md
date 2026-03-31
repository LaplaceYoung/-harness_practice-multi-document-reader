# Story Strip Toggle v11 Execution Plan

## Goal

Provide a compact-reading mode by allowing users to collapse the visual story strip and persist that preference locally.

## Tasks

### Task A: Tracking Bootstrap

- Add v11 in-progress entry in `docs/contracts/feature-list.json`.
- Keep v11 contract/plan in `active/` until verification closes.

### Task B: Preference Module

- Add `src/lib/ui-preferences.ts`:
  - schema for `storyCollapsed`
  - safe parser
  - read/write helpers with resilient fallback

### Task C: App Integration

- Wire preference restore in `mountReaderApp`.
- Add toggle button in story strip header.
- Persist updates when toggled.
- Keep event wiring isolated and reversible.

### Task D: i18n Extension

- Add labels for collapse/expand actions in both locales.

### Task E: Tests + Verification

- Add tests for preference parser and persistence roundtrip.
- Run structure/lint/test/build.
- Browser smoke for toggle + refresh persistence.

### Task F: Closeout

- Update progress log and feature evidence.
- Move v11 artifacts to `completed/`.

## Small Reversible Patch Strategy

- Introduce one new helper file and minimal app wiring.
- Keep DOM selectors and reader logic untouched outside story strip.
- Maintain additive CSS classes only.

## Definition of Done

- Story strip can be collapsed/expanded by user action.
- State persists across refresh.
- Quality gates pass and v11 artifacts are archived.
