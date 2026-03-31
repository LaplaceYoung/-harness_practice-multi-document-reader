# Structured Text Expansion v2 Plan

## Objective

Expand the document reader to support additional structured text formats while preserving lightweight runtime behavior.

## Steps

1. Add structured format detection helpers.
2. Add parser path for JSON/TOML/YAML/INI/Properties.
3. Render normalized JSON + key summary table for object-like content.
4. Update file picker accept list and surface support in docs/UI text.
5. Update tests and run lint/test/build.

## Acceptance

- Structured formats can be opened from picker.
- Parsing errors degrade gracefully to plain text.
- Existing verification gates all pass.
