# Contract: Multi-Document Reader v2 (Structured Text Expansion)

## Scope

- Extend reader support for structured text formats with dedicated parsing paths.
- Cover at least `json` and `toml`; include `yaml/yml/ini/properties` compatibility.
- Keep the app lightweight: parse active doc only, no backend dependency.
- Execute in parallel-agent harness mode and persist evidence.

## Non-Goals

- Editing structured files.
- Full schema validation for every config dialect.

## Deliverables

- Parser updates for structured text visualization.
- File picker and UI wording updates for expanded formats.
- Harness artifacts for v2 planning/progress/feature tracking.

## Verification

- `npm run lint`
- `npm run test`
- `npm run build`
- Browser smoke (open structured files and confirm render) when local port policy allows.

## Failure Conditions

- `json` or `toml` cannot be parsed/rendered.
- Build pipeline fails.

## Risks

- Local environment may block preview port binding; browser smoke can be temporarily blocked by OS policy.
