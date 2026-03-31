# Contract: Compact Mode Shortcut v12

## Scope

- Add keyboard shortcut for toggling story-strip compact mode.
- Expose compact-mode state clearly in topbar hint text.
- Keep existing persistence behavior unchanged.

## Non-Goals

- No parser/runtime data contract changes.
- No redesign of story-strip visual language.
- No backend/user-account sync for preferences.

## Deliverables

- App-level keyboard shortcut handling for compact-mode toggle.
- Topbar hint indicator showing compact-mode state.
- i18n keys for shortcut hint and compact-mode status.
- Tests covering keyboard toggle behavior.
- Harness tracking and archive artifacts.

## Verification

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1`
- `npm run lint`
- `npm.cmd run test`
- `npm.cmd run build`
- UI test confirms shortcut toggles and persisted state updates.

## Evaluation Thresholds

- Shortcut `Ctrl/Cmd + Shift + V` toggles compact mode reliably.
- Hint text reflects current compact-mode state in both locales.
- Existing interactions remain stable.
- Full quality gates pass.

## Failure Conditions

- Shortcut does not trigger or conflicts with existing controls.
- Hint status is stale or inconsistent with real state.
- Regressions in existing reader workflows.

## Risks And Mitigations

- Risk: global key handler causes accidental toggles.
  - Mitigation: require modifier combination and prevent default only on exact match.
- Risk: translated hint strings drift from actual state.
  - Mitigation: compute hint from current runtime state in render path.
