# i18n System-Locale Adaptation v9 Execution Plan

## Goal

Enable multilingual UI adaptation with system-language-first resolution while preserving reader performance and harness verification discipline.

## Tasks

### Task A: Tracking Bootstrap

- Add v9 in-progress entry to `docs/contracts/feature-list.json`.
- Create v9 active contract and active execution plan artifacts.

### Task B: i18n Foundation

- Add `src/lib/i18n.ts`:
  - supported locales (`en`, `zh-CN`)
  - locale resolution (`languages -> language -> default`)
  - robust locale normalization and region fallback
  - translator with default-locale and key-self fallback

### Task C: App Integration

- Wire `mountReaderApp` to detect system locale and initialize translator.
- Replace shell-visible hard-coded strings in `src/app.ts` with translation keys.
- Ensure search counter and status text use i18n paths.

### Task D: TDD And Verification

- Add/maintain `tests/i18n.test.ts` for locale priority, normalization, and fallback behavior.
- Run full gates:
  1. structure check
  2. lint
  3. test
  4. build

### Task E: Closeout

- Update `docs/artifacts/progress-log.md` with completed evidence.
- Mark v9 feature entry as pass with concrete command results.
- Move v9 contract/plan from `active/` to `completed/`.

## Small Reversible Patch Strategy

- Keep i18n isolated in a new library module.
- Integrate through localized string lookup only; avoid changing parser/core data contracts.
- Prefer copy substitution in templates without altering existing control flow.

## Definition of Done

- Reader UI text adapts to system language (`zh-CN`/`en`) with deterministic fallback.
- Locale and translation fallback tests pass.
- Full harness verification gates pass.
- v9 artifacts are archived to `completed` with evidence.
