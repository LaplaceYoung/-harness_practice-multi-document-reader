# Compact Mode Shortcut v12 Execution Plan

## Goal

Improve usability by adding a keyboard shortcut for story-strip compact mode and surfacing mode state in topbar metadata.

## Tasks

### Task A: Tracking

- Add v12 in-progress entry to `docs/contracts/feature-list.json`.
- Keep v12 contract/plan in `active/` until verification is complete.

### Task B: i18n Keys

- Add keys for compact mode labels and shortcut suffix.

### Task C: App Wiring

- Add computed topbar hint string including compact-mode state.
- Add keyboard shortcut handling: `Ctrl/Cmd + Shift + V` toggles story strip.
- Reuse existing preference persistence path.

### Task D: Tests

- Extend `tests/app-story-strip.test.ts` with shortcut toggle case.

### Task E: Verification + Archive

- Run structure/lint/test/build.
- Update progress and feature evidence.
- Move v12 artifacts from `active/` to `completed/`.

## Small Reversible Patch Strategy

- Keep all changes in `src/app.ts`, `src/lib/i18n.ts`, and one existing test file.
- Avoid touching parser/session core logic.

## Definition of Done

- Keyboard shortcut toggles compact mode.
- Topbar hint shows compact mode state.
- Tests and quality gates pass.
- v12 artifacts archived with evidence.
