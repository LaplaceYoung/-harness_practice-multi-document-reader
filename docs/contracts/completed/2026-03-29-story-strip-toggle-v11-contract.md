# Contract: Story Strip Toggle v11

## Scope

- Add a user control to collapse/expand the visual story strip.
- Persist the user preference locally so subsequent sessions keep the chosen state.
- Keep all current reader core workflows unchanged.

## Non-Goals

- No parser/session data model changes.
- No backend sync of UI preference.
- No redesign of existing file/search/bookmark flows.

## Deliverables

- UI preference helper module for safe parse/restore/persist.
- App integration for story-strip toggle state and rendering behavior.
- i18n keys for toggle labels in `en` and `zh-CN`.
- Tests for preference parse/roundtrip behavior.
- Harness evidence updates and artifact archive.

## Verification

- `powershell -ExecutionPolicy Bypass -File .\scripts\check-harness-structure.ps1`
- `npm run lint`
- `npm.cmd run test`
- `npm.cmd run build`
- Browser smoke: toggle story strip, refresh, verify state remains.

## Evaluation Thresholds

- Toggle reacts immediately and is keyboard-accessible.
- Preference survives page reload via local storage.
- Existing interactions still function.
- Full quality gates pass.

## Failure Conditions

- Toggle state not persisted.
- Broken layout in collapsed mode.
- Regressions in search/open/bookmark interactions.

## Risks And Mitigations

- Risk: preference payload corruption.
  - Mitigation: strict parser with fallback defaults.
- Risk: collapsed mode introduces layout jumps.
  - Mitigation: scoped CSS transitions and stable container spacing.
