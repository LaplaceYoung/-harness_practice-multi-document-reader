# Contract: i18n System-Locale Adaptation v9

## Scope

- Add front-end i18n capability with multi-language dictionaries.
- Resolve UI locale by system language priority (`navigator.languages` first, then `navigator.language`).
- Apply i18n to the reader shell UX (header, library, search, status, empty state, bookmark controls).

## Non-Goals

- No backend localization pipeline.
- No runtime user language switcher UI in v9.
- No parser-note translation retrofit for all format-specific parse notes.

## Deliverables

- `src/lib/i18n.ts` with locale resolution, browser locale detection, dictionary catalog, and translator fallback.
- `src/app.ts` integration using i18n keys for visible shell text.
- `tests/i18n.test.ts` covering locale priority/fallback and translation fallback behavior.
- Harness tracking updates in feature list and progress log.

## Verification

- `powershell -ExecutionPolicy Bypass -File .\scripts\check-harness-structure.ps1`
- `npm run lint`
- `npm.cmd run test`
- `npm.cmd run build`
- Browser smoke: verify Chinese and English system locales render different UI labels and search counter copy remains correct.

## Evaluation Thresholds

- System-language-first: locale selection follows `languages -> language -> default`.
- Fallback safety: unknown/unsupported locales fall back to default language.
- Coverage: main reader shell text is translated through dictionary keys.
- Quality: lint/test/build all pass.

## Failure Conditions

- Locale selection ignores `navigator.languages` priority.
- Missing key in selected locale causes blank or broken UI text.
- Core shell strings remain hard-coded and non-localized.

## Risks And Mitigations

- Risk: locale strings with mixed case/underscore are misclassified.
  - Mitigation: normalize locale tags and add targeted tests.
- Risk: missing keys across locales cause regressions.
  - Mitigation: implement default-locale fallback and key-self fallback.
- Risk: i18n patch introduces UI copy regressions.
  - Mitigation: keep key names explicit and run end-to-end smoke checks.
