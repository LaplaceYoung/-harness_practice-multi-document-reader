# Focus Mode + Reading Scale v15 Execution Plan

## Goal

Deliver two reader-comfort capabilities: one-click focus mode and S/M/L reading scale presets, with persisted preferences and minimal reversible patches.

## Tasks

### Task A: Preference Model

- Extend `src/lib/ui-preferences.ts`:
  - add `focusReading: boolean`
  - add `readingScale: "small" | "medium" | "large"`
  - add setters and sanitization for new fields

### Task B: App Controls + State

- Extend app state in `src/app.ts` with `focusReading` and `readingScale`.
- Add controls:
  - focus mode toggle button
  - reading scale S/M/L segmented controls
- Persist through updated ui-preferences helpers.

### Task C: Reader-First Styling

- Add focus mode shell class / data attributes.
- In focus mode:
  - hide story strip and library
  - tighten top chrome and keep reader body dominant
- Add reading scale style variants for `.reader-prose`.

### Task D: Tests + Verification

- Extend `tests/ui-preferences.test.ts` for new fields.
- Add/update jsdom UI test for focus mode + scale persistence.
- Run structure/lint/test/build.

### Task E: Archive

- Update `docs/contracts/feature-list.json` with pass evidence.
- Append `docs/artifacts/progress-log.md`.
- Move v15 contract/plan from `active/` to `completed/`.

## Small Reversible Patch Strategy

- Keep implementation local to `ui-preferences`, `app`, `styles`, and tests.
- Avoid changes in parser/session modules.

## Definition of Done

- Both features implemented and persisted.
- Visual behavior is obvious and useful.
- Quality gates pass and artifacts archived.
