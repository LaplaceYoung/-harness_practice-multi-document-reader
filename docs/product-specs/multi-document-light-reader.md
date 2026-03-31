# Multi-Document Light Reader (Spec)

## Goal

Deliver a fast, local-first document reader that supports common office and text formats while keeping memory usage and interface complexity low.

## Target Outcome

- User can open and switch between multiple documents in one window.
- Reader supports mainstream file suffixes such as `pdf`, `doc/docx`, `md`, `xlsx/xls`, and common text/image formats.
- Rendering remains responsive by parsing only active documents and evicting old parsed payloads from memory.
- UI follows a warm, minimal, premium visual style inspired by Anthropic Claude aesthetics.

## Functional Scope

1. Multi-document session
   - Open multiple files at once.
   - View loaded files in sidebar and tab strip.
   - Switch active document without re-upload.
   - Close document tab.

2. Format support
   - Structured parse: `pdf`, `docx`, `xlsx/xls/csv/tsv`, `md`.
   - Compatibility parse: `doc/odt/rtf` via text extraction fallback.
   - Native preview: image files and HTML/text-like files.

3. Lightweight behavior
   - Parse on demand only for active document.
   - Keep only limited parsed documents in memory cache.
   - Truncate huge textual payloads to protect responsiveness.

## Non-Goals

- Full-fidelity WYSIWYG rendering parity with Office/Adobe.
- Editing capability.
- Cloud sync and collaboration.

## Acceptance Criteria

- App boots and renders empty state.
- User can load at least one file for each key format class (`pdf`, `word`, `markdown`, `spreadsheet`, `text`).
- Switching tabs works and does not crash.
- Build and tests pass locally.
