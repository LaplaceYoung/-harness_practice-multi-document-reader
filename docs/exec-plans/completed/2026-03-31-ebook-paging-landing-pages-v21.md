# Ebook Paging + Layout Polish + Landing Page + GitHub Delivery v21

## Goal

Finish the remaining product and delivery work requested by the user: ebook left-right paging, image reliability, layout polish, bilingual docs, GitHub Pages landing page, and remote publication.

## Task Breakdown

### Task 1: Reader Runtime And Layout

Ownership:
- `src/app.ts`
- `src/styles.css`
- `src/lib/i18n.ts`

Expected output:
- Runtime-safe artwork URLs.
- Ebook pagination controls and viewport behavior.
- Cleaner reader-first typography and surface hierarchy.

### Task 2: Landing Page And Pages Delivery

Ownership:
- `site/index.html`
- `site/styles.css`
- `site/assets/*`
- `.github/workflows/pages.yml`
- `scripts/pages-smoke.mjs`

Expected output:
- Claude-like static marketing page without gradients.
- GitHub Pages deployment workflow.
- Local executable smoke check for landing page assets and homepage.

### Task 3: Docs And Publication

Ownership:
- `README.md`
- `README.zh-CN.md`
- `docs/contracts/feature-list.json`
- `docs/artifacts/progress-log.md`

Expected output:
- Bilingual product + harness documentation.
- Updated harness artifacts with concrete evidence.
- GitHub remote push and publication trace.

## Verification Gates

- `npm run lint`
- `npm.cmd run test`
- `npm.cmd run build`
- `npm run smoke:pages`
- `npm.cmd run build:electron`
- `npm.cmd run build:tauri`
- `npm run smoke:packaged:quick`

## Definition Of Done

- User-facing reading and landing-page requirements are implemented.
- Docs explain both product outcome and harness method.
- Repo is pushed to the target GitHub repository with Pages deployment workflow included.
