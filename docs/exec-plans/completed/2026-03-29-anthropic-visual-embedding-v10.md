# Anthropic Visual Embedding v10 Execution Plan

## Goal

Integrate user-provided illustration assets into the reader and elevate the interface toward a more Anthropic-like aesthetic while maintaining reliability and speed.

## Tasks

### Task A: Harness Tracking

- Add v10 in-progress entry in `docs/contracts/feature-list.json`.
- Keep v10 contract/plan in `active/` until full verification passes.

### Task B: Asset Stabilization

- Move/copy the three provided images into stable paths under `public/art/`.
- Use deterministic file names suitable for production references.

### Task C: UI Structure Patch

- Update `src/app.ts` to add a visual narrative section that references the three assets.
- Keep reader controls and document workflow unchanged.

### Task D: Visual System Refinement

- Update `src/styles.css` with a more Anthropic-aligned direction:
  - calmer neutral palette
  - refined typography hierarchy
  - cleaner spacing rhythm
  - restrained entrance animation for the visual cards
  - responsive adaptation for narrow screens

### Task E: i18n Extension

- Extend `src/lib/i18n.ts` with keys for new section heading, support text, captions, and alt text.

### Task F: Verification + Archive

- Run structure/lint/test/build and browser smoke.
- Update progress log and v10 evidence.
- Mark v10 as pass and move artifacts from `active/` to `completed/`.

## Small Reversible Patch Strategy

- Keep business logic untouched; only add view-layer structure and style tokens.
- Use additive CSS classes and localized template insertion.
- Preserve previous component and action selectors to avoid event wiring regressions.

## Definition of Done

- Three user images are embedded with stable asset paths.
- UI presents a more Anthropic-like visual tone while staying lightweight and readable.
- Existing functionality remains intact.
- Quality gates pass and v10 artifacts are archived with evidence.
