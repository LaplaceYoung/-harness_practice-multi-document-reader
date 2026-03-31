# Contract: Multi-Document Light Reader v1

## Scope

- Build a browser-based lightweight reader with multi-tab document browsing.
- Implement parser routing for major file types with graceful fallback.
- Deliver Anthropic-Claude-inspired visual language (warm minimal, clean hierarchy, restrained accent).

## Non-Goals

- Rich editing, annotation, sync, or backend services.
- Perfect binary `.doc` rendering fidelity.

## Deliverables

- Frontend application files (`index.html`, `src/*`, configs).
- Parsing pipeline supporting pdf/doc/docx/md/xlsx/xls/csv and text/image/html fallback.
- Runtime cache eviction strategy for parsed payloads.
- Session bootstrap script (`scripts/init.sh`).

## Verification

- `npm run typecheck`
- `npm run test`
- `npm run build`
- Browser smoke: load UI, open selector workflow, verify no crash on main route.

## Evaluation Thresholds

- Product depth: Supports multi-document workflow + multi-format parsing classes.
- Functionality: Core path open -> parse -> display -> switch -> close works.
- Visual design: Interface is clean, minimal, and consistent with requested style.
- Code quality: Strict TypeScript + tests for parser utility classification.

## Failure Conditions

- Build/test failure.
- Cannot render active document after file selection.
- Major format class unsupported without fallback path.

## Risks And Mitigation

- Risk: Legacy `.doc` structure is hard to parse in-browser.
  - Mitigation: Binary text extraction fallback with explicit compatibility note.
- Risk: Large files may hurt responsiveness.
  - Mitigation: Parse only active file + payload truncation + cache eviction.
