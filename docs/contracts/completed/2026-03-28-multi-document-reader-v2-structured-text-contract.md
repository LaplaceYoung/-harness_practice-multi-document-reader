# Contract: Multi-Document Light Reader v2 (Structured Text Expansion)

## Scope

- Extend reader support for structured text formats: `json`, `toml`, `yaml/yml`, `ini/conf`, `properties`.
- Keep parser lightweight and browser-safe.
- Preserve existing multi-document workflow and Claude-style UI.

## Non-Goals

- Full semantic editors for structured formats.
- Schema validation or editing.

## Deliverables

- Parser-level structured render path (normalized view + key summary).
- File type detection for new suffixes.
- Picker accept-list updates for newly supported formats.
- Test updates for format routing.

## Verification

- `npm run lint`
- `npm run test`
- `npm run build`

## Evaluation Thresholds

- Functionality: new structured formats open without crash.
- Reliability: fallback to plain text on parser failure.
- Performance: no heavy parser stack; dynamic import for TOML/YAML parser paths.

## Risks

- Parsing malformed source may fail.
  - Mitigation: explicit parse error fallback to raw text.
