# Contract: Anthropic Visual Embedding v10

## Scope

- Embed the three provided illustration assets into the product UI as first-class visual components.
- Refine shell layout and visual language to better align with Anthropic-style aesthetics (calm editorial hierarchy, neutral paper palette, restrained motion).
- Keep current reader core capabilities unchanged.

## Non-Goals

- No parser or file-format support changes.
- No session model migration.
- No backend or deployment changes.

## Deliverables

- Stable, clean public asset paths for all three user-provided images.
- UI structure update in `src/app.ts` adding a visual narrative section that uses these assets.
- Design-system-level style refinement in `src/styles.css` to better match Anthropic-inspired direction.
- i18n copy extension for newly introduced visual section labels/captions.
- Harness evidence updates and archive of v10 artifacts.

## Verification

- `powershell -ExecutionPolicy Bypass -File .\scripts\check-harness-structure.ps1`
- `npm run lint`
- `npm.cmd run test`
- `npm.cmd run build`
- Browser smoke: verify three images render, layout stays responsive, console errors = 0.

## Evaluation Thresholds

- All three assets are embedded and visible in desktop and mobile layouts.
- Visual hierarchy is cleaner and more editorial while preserving readability.
- Existing reader actions (open/search/bookmark/tab switch) still work.
- Full quality gates pass.

## Failure Conditions

- Asset paths are unstable or images do not render.
- UI redesign breaks core interactions.
- Accessibility/contrast or responsive behavior regresses.

## Risks And Mitigations

- Risk: visual additions increase clutter and reduce clarity.
  - Mitigation: dedicate a single narrative strip with constrained spacing and typography.
- Risk: image-heavy section hurts perceived performance.
  - Mitigation: use lazy loading and bounded card dimensions.
- Risk: style changes diverge from existing architecture.
  - Mitigation: keep changes localized to shell/hero styling without altering business logic flow.
