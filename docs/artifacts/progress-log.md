# Progress Log

## 2026-03-28 | Generator

### Completed

- Built `Reader Atelier`, a lightweight multi-document reader with Anthropic-Claude-inspired visual language.
- Implemented multi-document workflow: open, tab switch, sidebar selection, close document.
- Implemented parser adapters for `pdf`, `doc/docx/odt/rtf`, `md`, `xlsx/xls/csv/tsv`, HTML/text/image and binary fallback.
- Added on-demand parsing and parsed-payload cache eviction for long-session memory control.
- Added bootstrap script `scripts/init.sh` for repeatable long-running session startup.
- Added product spec, contract, execution plan, and feature-list status updates.

### Verified

- `powershell -ExecutionPolicy Bypass -File .\scripts\check-harness-structure.ps1` -> PASS
- `npm run lint` -> PASS (0 errors)
- `npm run test` -> PASS (4/4)
- `npm run build` -> PASS
- Playwright smoke on `http://127.0.0.1:4273`: page load, file open workflow, markdown/csv/doc parse and tab switching, console error count 0.

### Next

- Add parser-focused regression fixtures for real-world large files (especially complex PDF and legacy DOC).
- Consider optional workerized parsing pipeline for very large spreadsheet/PDF datasets.

### Risks

- Legacy `.doc` remains compatibility mode (text extraction), not full-fidelity layout rendering.

## 2026-03-28 | Generator (v2 Structured Text Expansion)

### Completed

- Added structured parser routing for `json`, `toml`, `yaml/yml`, `ini/conf`, and `properties`.
- Added normalized rendering path for structured text: top-level key summary + normalized JSON preview.
- Added safe parse failure fallback to raw text view for malformed structured files.
- Updated format detection utilities and test coverage (`inferStructuredTextFormat`).
- Updated picker accept-list to include additional structured text suffixes.
- Added v2 contract and execution plan artifacts.

### Verified

- `npm run lint` -> PASS (0 errors)
- `npm run test` -> PASS (5/5)
- `npm run build` -> PASS
- Playwright smoke on `http://127.0.0.1:4273` -> loaded `config.json/config.toml/config.yaml/config.ini/gradle.properties`, structured view rendered, console errors = 0

### Next

- Add larger real-world fixtures for nested `toml/yaml` files.
- Add optional lightweight syntax-color tokens for structured code blocks.

### Risks

- Structured parser path currently favors normalized readability over preserving comments/ordering fidelity.

## 2026-03-28 | Main Agent (Competitive Research + Task Allocation)

### Completed

- Performed official-source competitive research for desktop document readers and office/multi-format alternatives.
- Wrote report: `docs/artifacts/2026-03-28-competitive-landscape-report.md`.
- Created v3 active contract and execution plan for parallel subagent delivery.
- Added feature tracking entries for v3 planning completion and v3 implementation pending status.

### Verified

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1` -> PASS
- Report includes official product source links and explicit gap analysis.
- Active plan includes owner/scope/verification gates for tasks A/B/C/D.

### Next

- Start v3 execution round with subagents according to `docs/exec-plans/active/2026-03-28-competitive-response-v3.md`.
- Integrate and verify with lint/test/build + Playwright smoke.

### Risks

- Competitor pages are time-sensitive; feature/pricing wording may change by release region.

## 2026-03-28 | Worker D (v3 Task D: Documentation Automation)

### Completed

- Updated `docs/artifacts/templates/competitive-monthly-review.md` with explicit sections for feature/pricing/platform/risk/action changes and evidence URLs.
- Updated `docs/runbooks/competitive-tracking.md` with source priority, evidence standard, and monthly cadence.
- Updated `docs/exec-plans/active/2026-03-28-competitive-response-v3.md` Task D with executable commands and artifact output path.

### Verified

- Manual doc audit confirms required fields are present in template and runbook.
- Active plan now contains command-level execution hints for Task D.

### Next

- Create next monthly artifact from template and run first standardized review cycle.

### Risks

- Monthly report quality still depends on disciplined evidence linking by operator.

## 2026-03-29 | Main Agent (v3 Multi-Agent Implementation Integration)

### Completed

- Ran parallel subagent execution for v3 tasks A/B/C/D.
- Integrated search/navigation capability:
  - Single-document search with highlight + hit count + prev/next navigation.
  - Cross-document search panel over open document corpus.
- Integrated session persistence and bookmarks:
  - Recent files, search query, active doc name skeleton persistence via localStorage.
  - Per-document bookmark add/jump/delete.
- Integrated parser registry boundary refactor and structured fixtures tests.
- Added competitive tracking template + runbook for recurring market monitoring.
- Promoted v3 contract/plan from `active` to `completed` after verification.

### Verified

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1` -> PASS
- `npm run lint` -> PASS
- `npm.cmd run test` -> PASS (34 tests)
- `npm.cmd run build` -> PASS
- Playwright smoke on `http://127.0.0.1:4273`:
  - open `alpha.md/beta.json/gamma.toml`
  - search `nebula` and verify highlight + `1/2` style hit counter
  - verify cross-doc result entries
  - add bookmark then delete bookmark
  - refresh page and verify recent files + search query persistence
  - console errors = 0

### Next

- Add stress benchmark for cross-document search latency with 20+ files.
- Add optional persistence for per-doc last-hit index if needed.

### Risks

- Session persistence stores metadata skeleton, not raw File blobs; full document content cannot be restored across browser refresh without re-open.

## 2026-03-29 | Main Agent (v4 Search Persistence + Stress)

### Completed

- Added per-document search cursor persistence in session skeleton (`searchCursorByDoc`) with backward-compatible parsing.
- Integrated app-level cursor restore flow:
  - restore per-doc cursor on document switch/open
  - persist cursor updates on next/prev navigation
  - safely clamp restored cursor when current hit count is smaller
  - clear closed-document cursor entries to avoid stale cursor carryover
- Added deterministic 20+ document stress test: `tests/search-stress.test.ts`.
- Closed v4 planning artifacts by moving contract/plan from `active/` to `completed/`.
- Updated feature tracking for v4 pass with concrete verification evidence.

### Verified

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1` -> PASS
- `npm run lint` -> PASS
- `npm.cmd run test` -> PASS (8 files, 38 tests)
- `npm.cmd run build` -> PASS
- Playwright smoke on `http://127.0.0.1:4273`:
  - injected `alpha.md/beta.json/gamma.toml` via browser `File` objects
  - set `alpha.md` search cursor to `2/2`, switched to `beta.json`, then back to `alpha.md` and confirmed `2/2`
  - refreshed page, reopened same docs, and confirmed `alpha.md` still restores `2/2`
  - console errors = 0

### Next

- Extend browser smoke automation to explicitly assert per-doc hit cursor restore after refresh.
- Optionally store per-doc cursor keyed by query hash if users need query-specific cursor recall.

### Risks

- Cursor map is keyed by file name; same-name files from different folders in one session can share cursor state.

## 2026-03-29 | Main Agent (v5 Cursor Signature Isolation)

### Completed

- Introduced signature-based cursor key helpers in `src/lib/session.ts`:
  - `buildSearchCursorKey`
  - `getSearchCursorIndex`
  - `migrateLegacySearchCursor`
- Updated app cursor flow in `src/app.ts`:
  - read cursor by signature key (`name|size|lastModified`)
  - migrate legacy file-name key on read
  - clear legacy and signature keys on close
  - keep existing search/bookmark UX unchanged
- Extended regression tests in `tests/app-session.test.ts` for key build/read/migrate behavior.
- Created and closed v5 contract/plan artifacts.

### Verified

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1` -> PASS
- `npm run lint` -> PASS
- `npm.cmd run test` -> PASS (8 files, 41 tests)
- `npm.cmd run build` -> PASS
- Playwright smoke on `http://127.0.0.1:4274`:
  - injected two same-name files (`same.md`) with different `size/lastModified`
  - moved first doc cursor to `2/2`, switched to second doc (`1/1`), switched back and retained `2/2`
  - checked localStorage `reader-atelier/session-v3`:
    - `searchCursorByDoc` keys are signature keys (`same.md|24|111`, `same.md|17|222`)
    - no plain `same.md` key
  - console errors = 0

### Next

- If needed, apply the same signature-key strategy to bookmark grouping (currently still grouped by file name).
- Add one automated browser smoke script to make this same-name regression check repeatable in CI.

### Risks

- Signature key relies on `name+size+lastModified`; copied files with identical triples will still share cursor state.

## 2026-03-29 | Main Agent (v6 Bookmark Signature Isolation)

### Completed

- Added bookmark-group helper APIs in `src/lib/session.ts`:
  - `getBookmarkGroupEntries`
  - `migrateLegacyBookmarkGroups`
- Updated bookmark flow in `src/app.ts` to signature-key grouping:
  - read bookmark list by signature key with legacy fallback
  - migrate legacy name-keyed group on active document selection/open
  - write/delete bookmarks to signature key and cleanup legacy key
- Extended `tests/app-session.test.ts` for bookmark group fallback + migration behavior.
- Moved v6 contract/plan artifacts from `active/` to `completed/`.

### Verified

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1` -> PASS
- `npm run lint` -> PASS
- `npm.cmd run test` -> PASS (8 files, 43 tests)
- `npm.cmd run build` -> PASS
- Playwright smoke on `http://127.0.0.1:4275`:
  - injected two same-name files (`same.md`) with different `size/lastModified`
  - added bookmarks in both docs (`nebula #2` and `nebula #1`)
  - switched tabs and confirmed each doc only displays its own bookmark group
  - localStorage `bookmarksByDoc` keys:
    - `same.md|24|111`
    - `same.md|17|222`
  - no plain `same.md` key, console errors = 0

### Next

- Add explicit automated browser smoke script for same-name bookmark isolation so this regression is executable in CI.
- Consider exposing file signature summary in admin/debug panel for easier support diagnostics.

### Risks

- Signature-key strategy still assumes `name+size+lastModified` uniquely identifies a doc in-session.

## 2026-03-29 | Main Agent (v7 Query-Scoped Cursor)

### Completed

- Added query-scoped cursor helpers in `src/lib/session.ts`:
  - `normalizeSearchCursorQuery`
  - `buildSearchCursorScopeKey`
  - extended `getSearchCursorIndex(..., query)` retrieval path
- Updated app cursor flow in `src/app.ts`:
  - read cursor by `(doc signature, query)` tuple
  - write cursor into scoped keys during search navigation
  - restore query-specific cursor on query switches
  - cleanup scoped cursor keys on document close
- Added TDD coverage in `tests/app-session.test.ts`:
  - query-scope key normalization
  - retrieval precedence of scoped key over base key
- Created and completed v7 contract/plan artifacts.

### Verified

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1` -> PASS
- `npm run lint` -> PASS
- `npm.cmd run test` -> PASS (8 files, 45 tests)
- `npm.cmd run build` -> PASS
- Playwright smoke on `http://127.0.0.1:4276`:
  - opened `scope.md` with `nebula nebula aurora aurora`
  - set `nebula` cursor to `2/2`
  - switched to `aurora`, set cursor to `2/2`
  - switched query back and forth, each query restored its own `2/2`
  - localStorage `searchCursorByDoc` contains:
    - `scope.md|43|777::q:nebula`
    - `scope.md|43|777::q:aurora`
  - console errors = 0

### Next

- Add cap/eviction strategy for scoped cursor keys if query diversity becomes large in long sessions.
- Optionally expose a lightweight diagnostics panel for session key counts.

### Risks

- Query-scoped keys increase session payload size for heavy search users.

## 2026-03-29 | Main Agent (v8 Query Cursor Cap)

### Completed

- Added capped query-scoped cursor helpers in `src/lib/session.ts`:
  - `MAX_QUERY_SCOPED_CURSOR_KEYS` (default 64)
  - `enforceQueryScopedCursorCap`
  - `upsertSearchCursorIndex`
- Integrated cap behavior:
  - restore path (`safeParseSessionSkeleton`) now enforces scoped-key cap
  - app write path (`setDocCursor`) now uses capped upsert helper
- Added TDD regression tests in `tests/app-session.test.ts`:
  - oldest scoped-key eviction while keeping base key
  - recency refresh on scoped-key update
  - restore-path cap enforcement
- Closed v8 contract/plan artifacts.

### Verified

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1` -> PASS
- `npm run lint` -> PASS
- `npm.cmd run test` -> PASS (8 files, 49 tests)
- `npm.cmd run build` -> PASS
- Playwright smoke on `http://127.0.0.1:4277`:
  - opened `cap.md`
  - generated 100 distinct queries via search input
  - localStorage `searchCursorByDoc` scoped key count = `64`
  - oldest keys evicted (`query-0` absent), latest preserved (`query-99` present)
  - console errors = 0

### Next

- If needed, make cap configurable via user settings and show current scoped-key usage in diagnostics.
- Add one automated script to run the cap-smoke path in CI.

### Risks

- Fixed cap (64) may need tuning for different user workloads.

## 2026-03-29 | Main Agent (v9 i18n System-Locale Adaptation)

### Completed

- Added `src/lib/i18n.ts` with:
  - supported locales (`en`, `zh-CN`)
  - system-language-first resolution (`navigator.languages -> navigator.language -> default`)
  - locale normalization for case and underscore (`EN_us`, `zh_cn`)
  - region fallback (`zh-* -> zh-CN`, `en-* -> en`)
  - translator fallback chain (current locale -> default locale -> key itself)
- Integrated i18n in `src/app.ts`:
  - detect browser locale at startup and set `document.documentElement.lang`
  - migrated reader shell copy to translation keys (topbar/library/search/status/empty/bookmark actions)
  - localized search counter text and parse-state strings
  - removed corrupted UI glyphs and normalized separators for readability
- Added `tests/i18n.test.ts` coverage for locale selection priority/normalization/fallback and translator fallback behavior.
- Created and closed v9 contract/plan artifacts.

### Verified

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1` -> PASS
- `npm run lint` -> PASS
- `npm.cmd run test` -> PASS (9 files, 57 tests)
- `npm.cmd run build` -> PASS
- Playwright smoke on `http://127.0.0.1:4278`:
  - page rendered localized Chinese UI labels
  - `document.documentElement.lang` = `zh-CN`
  - `navigator.languages` and `navigator.language` observed as `zh-CN`
  - console errors = 0

### Next

- Add user-visible manual language switch and persist user override in session/local storage.
- Expand dictionary coverage to parser note strings for full end-to-end localization consistency.

### Risks

- v9 relies on browser/system locale auto-detection only; users cannot override language in-app yet.

## 2026-03-29 | Main Agent (v10 Anthropic Visual Embedding)

### Completed

- Added stable image assets under `public/art/` from user-provided resources:
  - `anthropic-collaboration.png`
  - `anthropic-assembly.png`
  - `anthropic-complexity.png`
- Extended i18n copy in `src/lib/i18n.ts` for the new visual narrative module:
  - section eyebrow/title/description
  - per-image caption and alt text (en + zh-CN)
- Updated `src/app.ts` to embed a new `story-strip` section between topbar and workspace:
  - editorial intro copy
  - three visual cards with lazy-loaded images and localized captions
- Refined `src/styles.css` to align more closely with Anthropic-inspired aesthetics:
  - calmer paper-neutral palette and softer ink contrast
  - tuned typography hierarchy and spacing rhythm
  - dedicated visual-card composition with restrained entrance animation
  - responsive handling for story gallery on tablet/mobile

### Verified

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1` -> PASS
- `npm run lint` -> PASS
- `npm.cmd run test` -> PASS (9 files, 57 tests)
- `npm.cmd run build` -> PASS
- Playwright smoke on `http://127.0.0.1:4279`:
  - `story-strip` rendered with 3 cards
  - image load check: all 3 images `complete=true`, `naturalWidth=2048`, `naturalHeight=2048`
  - localized Chinese copy rendered with `document.documentElement.lang = zh-CN`
  - console errors = 0

### Next

- Add optional user toggle to collapse/expand the visual narrative strip for ultra-compact reading mode.
- Fine-tune parser-note chip styling and prose typography contrast for long-form readability at >1200px widths.

### Risks

- Large PNG assets may increase first paint bandwidth on slow networks; consider future optimized WebP variants while preserving source originals.

## 2026-03-29 | Main Agent (v11 Story Strip Toggle + Preference Persistence)

### Completed

- Added UI preference module [`src/lib/ui-preferences.ts`]:
  - `UI_PREFERENCES_STORAGE_KEY`
  - safe parse/load/save helpers
  - `setStoryStripCollapsed` update helper
- Integrated story-strip compact mode in [`src/app.ts`]:
  - restore `storyCollapsed` at startup from local storage
  - add localized toggle action button (`show/hide visuals`)
  - persist preference immediately on toggle
  - keep existing reader open/search/bookmark workflows unchanged
- Extended i18n dictionary in [`src/lib/i18n.ts`]:
  - `action.collapseVisuals`
  - `action.expandVisuals`
- Extended styling in [`src/styles.css`]:
  - story header/toggle styles
  - collapsed story-strip layout behavior
  - responsive adaptation for toggle header
- Added tests:
  - [`tests/ui-preferences.test.ts`] for parser/persistence helper behavior
  - [`tests/app-story-strip.test.ts`] (jsdom) for toggle + persistence across remount
- Added `jsdom` dev dependency for deterministic UI integration testing.

### Verified

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1` -> PASS
- `npm run lint` -> PASS
- `npm.cmd run test` -> PASS (11 files, 63 tests)
- `npm.cmd run build` -> PASS
- UI integration smoke:
  - `tests/app-story-strip.test.ts` verifies collapse toggle state persists through localStorage and remount
- Dev server availability smoke:
  - `Invoke-WebRequest http://127.0.0.1:4281` -> 200

### Next

- Add optional keyboard shortcut (for example `Ctrl/Cmd + Shift + V`) to toggle story strip quickly.
- Add user-visible “compact mode” indicator near topbar hint for clearer state awareness.

### Risks

- Playwright MCP browser launch remains unstable in this environment due persistent Chrome session conflicts; jsdom integration test is currently the reliable UI verification path.

## 2026-03-29 | Main Agent (v12 Compact Mode Shortcut + Hint State)

### Completed

- Extended i18n copy in [`src/lib/i18n.ts`]:
  - `hint.compactMode`
  - `hint.compactOn`
  - `hint.compactOff`
  - `hint.compactShortcut`
- Updated [`src/app.ts`]:
  - added runtime topbar hint string with compact-mode status and shortcut hint
  - integrated keyboard shortcut `Ctrl/Cmd + Shift + V` to toggle story strip
  - reused existing persisted preference path for state updates
- Updated UI integration coverage in [`tests/app-story-strip.test.ts`]:
  - verifies keyboard toggle path
  - verifies persisted collapsed state survives remount
  - verifies hint text reflects compact mode metadata

### Verified

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1` -> PASS
- `npm run lint` -> PASS
- `npm.cmd run test` -> PASS (11 files, 63 tests)
- `npm.cmd run build` -> PASS
- Dev server smoke:
  - `Invoke-WebRequest http://127.0.0.1:4282` -> 200

### Next

- Add dedicated compact-mode icon state near the story toggle for quicker visual scanning.
- Add optional user setting to choose default startup mode independent of last-session state.

### Risks

- Global shortcut may still overlap user habits in edge cases; current mitigation keeps strict modifier combination and narrow key match.

## 2026-03-29 | Main Agent (v13 More Formats + Electron/Tauri Packaging)

### Completed

- Expanded multi-format readability with additive parser routing:
  - Added `presentation` parser kind and registry mapping.
  - Added PPTX slide-text extraction path via `jszip` (`extractTextFromPptxBuffer`).
  - Added safe fallback for PPTX parse errors and legacy presentation formats (`ppt/odp`).
- Expanded open-file accept list for more text/config/code/presentation suffixes while preserving existing app/session logic.
- Extended i18n kind labels with `kind.presentation` (`en` + `zh-CN`).
- Added coverage:
  - `tests/utils.test.ts` assertions for `pptx` kind inference and name-based text file handling.
  - `tests/parsers-presentation.test.ts` with synthetic PPTX fixture for extraction and parse route verification.
- Added dual desktop packaging scaffolds:
  - Electron: `electron/main.cjs`, `electron/preload.cjs`, `electron-builder.json`, scripts.
  - Tauri: `src-tauri/` scaffold (`Cargo.toml`, `build.rs`, `src/main.rs`, `tauri.conf.json`) and scripts.
- Added minimal Windows icon resource for Tauri bundling: `src-tauri/icons/icon.ico`.

### Verified

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1` -> PASS
- `npm run lint` -> PASS
- `npm.cmd run test` -> PASS (12 files, 65 tests)
- `npm.cmd run build` -> PASS
- `npm.cmd run build:electron` -> PASS
  - output: `dist-electron\\harness-multi-document-reader Setup 0.1.0.exe`
- `npm.cmd run build:tauri` -> PASS
  - output: `E:\\EnvConfig\\rust_target\\release\\bundle\\msi\\harness-multi-document-reader_0.1.0_x64_en-US.msi`

### Next

- Add custom brand icons (`.ico/.png/.icns`) to replace temporary packaging icon assets.
- Add one smoke script each for Electron and Tauri packaged binaries to automate launch sanity checks.

### Risks

- Electron package currently uses default icon and missing package metadata (`author/description`) warnings; not blocking build but should be finalized before release.

## 2026-03-29 | Main Agent (v14 Reading Area Priority)

### Completed

- Applied reader-first layout optimization in [`src/styles.css`](F:\harness_test\src\styles.css):
  - Workspace proportions now prioritize reading (`library` narrowed to `clamp(220px, 16vw, 270px)` + dominant reader pane).
  - Reader panel gets stronger visual hierarchy via lighter body surface and prose emphasis.
  - Topbar/story strip density reduced so non-reading chrome is less dominant.
  - Mobile/tablet now render reader before library in workflow order (`reader` first, `library` second), with reduced library height.
- Kept runtime behavior unchanged (no parser/session/search/bookmark logic changes).
- Created and completed v14 contract/plan artifacts.

### Verified

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1` -> PASS
- `npm run lint` -> PASS
- `npm.cmd run test` -> PASS (12 files, 65 tests)
- `npm.cmd run build` -> PASS

### Next

- Add a one-click “reader focus” toggle (temporarily hide library + tabs metadata) for distraction-free reading.
- Tune typography presets (small/medium/large) for long-session reading comfort.

### Risks

- Current optimization is CSS-only and static; users cannot yet explicitly switch between “reader-first” and “balanced” layout modes.

## 2026-03-29 | Main Agent (v15 Focus Mode + Reading Scale)

### Completed

- Implemented one-click focus reading mode:
  - Added focus toggle action in topbar.
  - Added focus shortcut `Ctrl/Cmd + Shift + R`.
  - Focus mode hides non-reading chrome (`story strip`, `library`, `tabs`, secondary header metadata), keeping reader body primary.
- Implemented reading typography presets (`S/M/L`):
  - Added segmented scale controls in reader header.
  - Bound shell `data-reading-scale` to CSS variable presets for font size, line height, max width, and code block size.
- Extended UI preference model in `src/lib/ui-preferences.ts`:
  - `focusReading: boolean`
  - `readingScale: \"small\" | \"medium\" | \"large\"`
  - Added setters and sanitization while preserving backward compatibility.
- Extended i18n keys in `src/lib/i18n.ts` for focus-mode and reading-scale controls/status.
- Added/updated tests:
  - `tests/ui-preferences.test.ts` for new preference fields and setters.
  - `tests/app-reading-controls.test.ts` for focus/scale persistence across remount.

### Verified

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1` -> PASS
- `npm run lint` -> PASS
- `npm.cmd run test` -> PASS (13 files, 67 tests)
- `npm.cmd run build` -> PASS

### Next

- Add optional \"auto focus on open\" setting for long-form reading workflows.
- Add keyboard shortcuts for reading scale adjustments (for example `Ctrl/Cmd + +/-`).

### Risks

- Focus mode currently hides side panels entirely; users may need a quick transient peek gesture in future iteration.

## 2026-03-29 | Main Agent (v16 Competitive Search + Subagent Feedback Loop)

### Completed

- Refreshed competitor UI/function evidence using official sources (Adobe, Foxit, Sumatra, Okular, Zotero, PDFgear).
- Captured and merged dual-subagent reviews:
  - baseline gap audit (`Singer`)
  - adversarial challenge + one-week feasibility correction (`Carson`)
- Published v16 research artifact with fact/inference separation:
  - `docs/artifacts/2026-03-29-competitive-ui-function-feedback-loop-v16.md`
- Created completed v16 contract/plan artifacts.
- Hardened competitive loop docs:
  - updated `docs/runbooks/competitive-tracking.md` with mandatory dual-subagent gate
  - updated `docs/artifacts/templates/competitive-monthly-review.md` with baseline/challenge/arbitration sections

### Verified

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1` -> PASS
- Manual evidence audit:
  - all high-impact claims in v16 report include official URLs
  - final P0/P1/P2 priorities include explicit arbitration between two subagents

### Next

- Execute v17 P0 candidate A: Recent Files reopen loop.
- Execute v17 P0 candidate B: cross-document search coverage visibility (`indexed x/y`).
- Prepare staged PDF first-open optimization as follow-up after A/B stabilization.

### Risks

- Public competitor pages can change by region/version and require monthly refresh.
- Over-scoping (annotation/thumbnail/AI deep flow) before P0 closure may hurt lightweight positioning.

## 2026-03-29 | Main Agent (v17 Parallel Subagent Delivery: Recent Reopen + Cross-Search Coverage)

### Completed

- Dispatched two asynchronous workers with disjoint ownership under harness constraints.
- Integrated worker A infrastructure:
  - session recent metadata supports optional `path`
  - new desktop bridge module `src/lib/desktop-bridge.ts`
  - Electron IPC reopen pipeline in `electron/main.cjs` + `electron/preload.cjs`
  - `window.app.desktop` typing in `src/types.d.ts`
- Integrated worker B UX enhancement:
  - cross-doc panel now shows coverage `Indexed x/y`
  - status line indicates `filename-only` remainder when full-text index is incomplete
  - i18n keys added for coverage labels in `en` and `zh-CN`
- Mainline wiring and stabilization:
  - `app.ts` now supports recent reopen via desktop bridge with explicit error feedback
  - added fallback-safe handling for `File.path` and recent path persistence
- Added/kept regression tests:
  - `tests/recent-reopen.test.ts`
  - `tests/app-cross-search-coverage.test.ts`
  - `tests/app-recent-reopen.test.ts`
- Archived v17 contract/plan from `active` to `completed`.

### Verified

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1` -> PASS
- `npm run lint` -> PASS
- `npm.cmd run test` -> PASS (16 files, 77 tests)
- `npm.cmd run build` -> PASS
- `npm.cmd run build:electron` -> PASS
  - output: `dist-electron\\harness-multi-document-reader Setup 0.1.0.exe`

### Next

- Extend recent reopen capability to Tauri runtime (currently Electron-first).
- Add one packaged Electron smoke launch check to CI-like script.
- Start v18 P0-C candidate: staged PDF first-open readiness optimization.

### Risks

- Browser sandbox remains unable to reopen local files from path; feature is desktop-runtime dependent.
- Electron packaging still uses default icon and missing package metadata warnings (non-blocking).

## 2026-03-30 | Main Agent (v18 Ebook Mode + Direct PDF + Template Pack)

### Completed

- Replaced staged PDF text parsing path with direct embedded PDF display contract (`mode: embed`).
- Added ebook-kind expansion in file inference and parser routing:
  - `epub`, `mobi`, `azw3`, `fb2`, `xps`, `djvu`, `djv`
  - EPUB structured chapter extraction
  - FB2 paragraph extraction
  - XPS/DJVU embed compatibility path
  - MOBI/AZW3 compatibility fallback
- Removed app-side staged PDF preview/hydration logic and aligned runtime with direct embed rendering.
- Extended reader UI and style for ebook-focused presentation, while preserving reader-first layout.
- Extended accept list and i18n copy (including `kind.ebook` and embed fallback message).
- Added deterministic template preview generator:
  - script: `scripts/generate-preview-templates.mjs`
  - outputs under `public/templates/` with one sample per supported preview extension.
- Added/updated tests for new kind inference and parser/app behavior.
- Archived v18 contract/plan to completed.

### Verified

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1` -> PASS
- `npm run lint` -> PASS
- `npm.cmd run test` -> PASS (18 files, 85 tests)
- `npm.cmd run build` -> PASS
- `npm.cmd run build:electron` -> PASS
  - output: `dist-electron\\harness-multi-document-reader Setup 0.1.0.exe`
- `npm.cmd run build:tauri` -> PASS
  - output: `E:\\EnvConfig\\rust_target\\release\\bundle\\msi\\harness-multi-document-reader_0.1.0_x64_en-US.msi`
- `node scripts/generate-preview-templates.mjs` -> PASS
  - output: `public/templates/` sample pack generated

### Next

- Add an in-app "Open Template" quick menu to load `public/templates/*` in one click.
- Add packaged-binary smoke launch script for Electron/Tauri installers.
- Consider optional per-format capability hints in UI (direct, structured, compatibility).

### Risks

- Embedded preview support for `xps/djvu` depends on runtime/browser capability.
- `mobi/azw3` remain compatibility fallback and do not preserve full layout semantics.

## 2026-03-30 | Main Agent (v19 Template Center + Comic Formats + Packaged Smoke)

### Completed

- Added in-app template center to the library panel:
  - one-click template load per file type
  - load-all action for full preview pack
  - loading/error feedback and desktop local-file fallback when HTTP template fetch is unavailable
- Expanded ebook/comic format support:
  - `cbz` added as ebook comic render mode (image page flow)
  - `cbr` added as ebook compatibility fallback
  - parser object URL lifecycle hardened to avoid long-session leaks
- Expanded template generation coverage:
  - added `sample.cbz`, `sample.cbr`
  - preserved and extended office/openxml samples (`docx/pptx/xlsx/xls/ods`) and compatibility placeholders (`doc/rtf/ppt/odp`)
- Added packaged smoke loop:
  - new script `scripts/packaged-smoke-test.ps1`
  - validates installer run, app startup (Electron + Tauri), and template regression test execution
- Added/updated regression tests:
  - `tests/app-template-loader.test.ts`
  - `tests/template-pack-regression.test.ts`
  - extended `tests/parsers-ebook.test.ts` and `tests/utils.test.ts`

### Verified

- `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1` -> PASS
- `npm run templates:generate` -> PASS
- `npm run lint` -> PASS
- `npm.cmd run test` -> PASS (20 files, 90 tests)
- `npm.cmd run build` -> PASS
- `npm.cmd run build:electron` -> PASS
  - output: `dist-electron\\harness-multi-document-reader Setup 0.1.0.exe`
- `npm.cmd run build:tauri` -> PASS
  - output: `E:\\EnvConfig\\rust_target\\release\\bundle\\msi\\harness-multi-document-reader_0.1.0_x64_en-US.msi`
- `npm run smoke:packaged` -> PASS
  - Electron installer install + launch smoke passed
  - Tauri MSI install + launch smoke passed
  - `npm.cmd run test:templates` passed in smoke pipeline

### Next

- Add template filter/search within template center for large preview packs.
- Add screenshot-based packaged UI smoke to validate first-render layout after install.

### Risks

- CBR remains compatibility fallback rather than native RAR comic decoding.
- Embedded runtime support for some container formats can vary across host environments.

## 2026-03-30 | Main Agent (v20 Desktop Open Reliability + White Screen Guard)

### Completed

- Added Electron native file picker bridge:
  - `desktop:pickFiles` IPC in [`electron/main.cjs`](/F:/harness_test/electron/main.cjs)
  - preload exposure in [`electron/preload.cjs`](/F:/harness_test/electron/preload.cjs)
- Upgraded desktop bridge client API:
  - added `pickFiles()` and payload path support in [`src/lib/desktop-bridge.ts`](/F:/harness_test/src/lib/desktop-bridge.ts)
  - updated runtime typing in [`src/types.d.ts`](/F:/harness_test/src/types.d.ts)
- Reader open action now prefers desktop-native picker on desktop runtime:
  - integration in [`src/app.ts`](/F:/harness_test/src/app.ts)
- Added startup crash guard to prevent opaque white screen:
  - async bootstrap + visible failure panel in [`src/main.ts`](/F:/harness_test/src/main.ts)
  - failure UI style in [`src/styles.css`](/F:/harness_test/src/styles.css)
- Enabled Electron PDF plugin capability for embedded PDF path:
  - `plugins: true` in BrowserWindow config at [`electron/main.cjs`](/F:/harness_test/electron/main.cjs)
- Added regression coverage:
  - new [`tests/app-desktop-picker.test.ts`](/F:/harness_test/tests/app-desktop-picker.test.ts)
  - extended [`tests/recent-reopen.test.ts`](/F:/harness_test/tests/recent-reopen.test.ts)
  - updated [`tests/app-recent-reopen.test.ts`](/F:/harness_test/tests/app-recent-reopen.test.ts)

### Verified

- `npm run lint` -> PASS
- `npm.cmd run test` -> PASS (21 files, 93 tests)
- `npm.cmd run build` -> PASS
- `npm.cmd run build:electron` -> PASS
  - output: `dist-electron\\harness-multi-document-reader Setup 0.1.0.exe`
- `npm run smoke:packaged:quick` -> PASS
  - Electron/Tauri launch smoke passed
  - template regression passed
- `npm.cmd run build:tauri` -> PASS
  - output: `E:\\EnvConfig\\rust_target\\release\\bundle\\msi\\harness-multi-document-reader_0.1.0_x64_en-US.msi`

### Next

- Add screenshot-based packaged UI smoke to assert first-render (not only process alive).
- Add desktop-side open telemetry (optional debug log file) for quicker field diagnosis.

### Risks

- `plugins: true` improves Electron PDF embed compatibility but does not guarantee host-level PDF plugin behavior on every machine.

## 2026-03-31 | Main Agent (v21 Ebook Paging + Landing Page + Bilingual Delivery)

### Completed

- Fixed packaged/file-runtime art loading by resolving story-strip assets against the runtime base URL in [`src/app.ts`](/F:/harness_test/src/app.ts).
- Implemented ebook left-right paging for HTML ebook-mode documents:
  - ebook viewport state + page helpers in [`src/app.ts`](/F:/harness_test/src/app.ts)
  - prev/next controls and arrow-key navigation
  - regression coverage in [`tests/app-ebook-pagination.test.ts`](/F:/harness_test/tests/app-ebook-pagination.test.ts)
- Refined reader-first layout and flatter Claude-like visual treatment in [`src/styles.css`](/F:/harness_test/src/styles.css).
- Added bilingual documentation:
  - English [`README.md`](/F:/harness_test/README.md)
  - Chinese [`README.zh-CN.md`](/F:/harness_test/README.zh-CN.md)
- Added static Pages landing site and workflow:
  - [`site/index.html`](/F:/harness_test/site/index.html)
  - [`site/styles.css`](/F:/harness_test/site/styles.css)
  - [`.github/workflows/pages.yml`](/F:/harness_test/.github/workflows/pages.yml)
  - [`scripts/pages-smoke.mjs`](/F:/harness_test/scripts/pages-smoke.mjs)

### Verified

- `npm run lint` -> PASS
- `npm.cmd run test` -> PASS (23 files, 97 tests)
- `npm.cmd run build` -> PASS
- `npm run smoke:pages` -> PASS
- `npm.cmd run build:electron` -> PASS
  - output: `dist-electron\\harness-multi-document-reader 0.1.0.exe`
- `npm.cmd run build:tauri` -> PASS
  - output: `target-local\\tauri\\release\\bundle\\msi\\harness-multi-document-reader_0.1.0_x64_en-US.msi`

### Next

- Add a screenshot-based packaged smoke to validate first render after install.

### Risks

- Landing page is intentionally static and restrained; future marketing changes should preserve the non-gradient Claude-like direction.

## 2026-03-31 | Main Agent (v22 Tauri Build Guard + Release Hygiene)

### Completed

- Diagnosed the real Tauri packaging failure path:
  - plain `cargo build` success was dev-profile only
  - release+feature packaging path was affected by the machine's global `CARGO_TARGET_DIR`
- Added repo-owned Tauri build guard in [`scripts/build-tauri-guard.mjs`](/F:/harness_test/scripts/build-tauri-guard.mjs):
  - forces a repo-local `target-local\\tauri` target dir
  - emits actionable guidance when Windows policy blocks Cargo build scripts
  - uses explicit Windows `cmd.exe` invocation for stable `npx tauri build` execution
- Added regression coverage in [`tests/build-tauri-guard.test.ts`](/F:/harness_test/tests/build-tauri-guard.test.ts).
- Hardened release hygiene:
  - ignored local build caches in [`.gitignore`](/F:/harness_test/.gitignore)
  - updated [`scripts/packaged-smoke-test.ps1`](/F:/harness_test/scripts/packaged-smoke-test.ps1) to prefer repo-local Tauri artifacts
  - updated [`docs/runbooks/release-checklist.md`](/F:/harness_test/docs/runbooks/release-checklist.md) with GitHub/Pages and Tauri packaging checks
- Fixed a jsdom-only ebook pagination regression by syncing the viewport in [`tests/app-ebook-pagination.test.ts`](/F:/harness_test/tests/app-ebook-pagination.test.ts) after mocked layout metrics are injected.
- Published the repository to GitHub and verified remote delivery:
  - `git push -u origin main` completed successfully
  - GitHub Actions workflow `Deploy GitHub Pages` completed successfully
  - public URL [`https://laplaceyoung.github.io/-harness_practice-multi-document-reader/`](https://laplaceyoung.github.io/-harness_practice-multi-document-reader/) returned `200`

### Verified

- `npm.cmd run test -- tests/build-tauri-guard.test.ts` -> PASS
- `$env:CARGO_TARGET_DIR='F:\\harness_test\\target-local\\tauri'; cargo build --manifest-path src-tauri\\Cargo.toml --bins --features tauri/custom-protocol --release` -> PASS
- `npm.cmd run build:tauri` -> PASS
  - output: `target-local\\tauri\\release\\bundle\\msi\\harness-multi-document-reader_0.1.0_x64_en-US.msi`

### Next

- Add screenshot-based packaged startup checks if first-render regressions need stronger coverage.

### Risks

- Tauri packaging now depends on the repo-local guard script; running raw `tauri build` in a shell that inherits the old global target dir can still reproduce the original blocker.
