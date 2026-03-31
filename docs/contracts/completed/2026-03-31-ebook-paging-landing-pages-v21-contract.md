# Contract: Ebook Paging + Layout Polish + Landing Page + GitHub Delivery v21

## Scope

- Change ebook-mode reading from vertical long-scroll to left-right page turning.
- Fix packaged/runtime artwork loading.
- Refine the reader layout and typography toward a cleaner competitor-informed reading surface.
- Add bilingual project documentation.
- Add a restrained Claude-like GitHub Pages landing page and publish workflow.
- Push the repository to the target GitHub repo.

## Non-Goals

- No OCR-based PDF pipeline.
- No DRM support.
- No cloud sync or account system.

## Deliverables

- Runtime-safe artwork path resolution for app visuals.
- Ebook left-right paging controls for HTML ebook-mode documents.
- Refined app typography, hierarchy, and reader-first layout.
- Static Pages landing page in `site/` with GitHub Actions deployment workflow.
- `README.md` and `README.zh-CN.md` describing both product and harness method.
- Remote repo push and Pages-ready repo configuration.

## Verification

- `npm run lint`
- `npm.cmd run test`
- `npm.cmd run build`
- `npm run smoke:pages`
- `npm.cmd run build:electron`
- `npm.cmd run build:tauri`
- `npm run smoke:packaged:quick`

## Evaluation Thresholds

- Ebook HTML documents paginate horizontally with explicit prev/next controls.
- App artwork loads in packaged/file-based runtime.
- Landing page serves correctly with its assets.
- Documentation explains how harness engineering was used to deliver the product.
- Repository is pushed to the target GitHub remote.

## Failure Conditions

- Ebook mode still behaves as vertical-only scroll for structured ebook content.
- Artwork still depends on root-relative paths that fail under `file://`.
- Pages landing page exists but cannot serve or publish.
- README only describes the app and omits the harness architecture.
