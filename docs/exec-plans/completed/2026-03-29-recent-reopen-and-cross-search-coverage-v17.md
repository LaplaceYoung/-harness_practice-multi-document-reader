# Recent Reopen + Cross-Search Coverage v17 Execution Plan

## Goal

Complete two high-value one-week P0s in parallel: Recent Files reopen loop and cross-document search coverage visibility.

## Parallel Task Design

### Task A (Subagent Epicurus): Recent Reopen Infrastructure

Ownership:
- `src/lib/session.ts`
- `src/lib/desktop-bridge.ts` (new)
- `src/types.d.ts`
- `electron/main.cjs`
- `electron/preload.cjs`
- `tests/recent-reopen.test.ts` (new)

Expected output:
- Optional path in recent metadata and safe persistence compatibility.
- Desktop bridge API in renderer.
- Electron IPC file read/reopen pipeline with clear errors.
- Unit tests for serialization and bridge behavior.

### Task B (Subagent Franklin): Cross-Search Coverage UX

Ownership:
- `src/app.ts`
- `src/lib/i18n.ts`
- `src/styles.css`
- `tests/app-cross-search-coverage.test.ts` (new)

Expected output:
- Coverage indicator (`indexed x/y`) in cross-search panel.
- Stable result ordering and click-to-open behavior.
- i18n strings in `en` and `zh-CN`.
- Tests for coverage display and behavior stability.

## Main Agent Integration

1. Review worker patches and resolve boundary mismatches.
2. Integrate recent reopen UI wiring in `app.ts` if needed.
3. Resolve merge conflicts conservatively; preserve both feature intents.
4. Run full verification gates.

## Verification Gates

- Structure: `powershell -ExecutionPolicy Bypass -File .\\scripts\\check-harness-structure.ps1`
- Quality: `npm run lint && npm.cmd run test && npm.cmd run build`
- Desktop: `npm.cmd run build:electron`
- Regression focus:
  - open/switch/search/bookmark
  - focus mode + reading scale
  - i18n locale auto-match
  - recent reopen and cross-search coverage

## Definition of Done

- Two P0 features are user-visible and verified.
- Dual subagent outputs integrated without regressions.
- Contract/plan moved to completed with evidence in feature-list and progress-log.
