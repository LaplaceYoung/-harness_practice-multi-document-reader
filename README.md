# Reader Atelier

[中文说明](./README.zh-CN.md)

Reader Atelier is a multi-document desktop reader built inside a harness-engineering workspace. The product is intentionally used as the proof of the method: the app, the packaging flow, the contracts, the execution plans, and the verification artifacts all live in the same repository.

## Product

- Broad local reading support: `pdf`, `doc`, `docx`, `rtf`, `md`, `txt`, `html`, `xhtml`, `xml`
- Ebook-mode support: `epub`, `mobi`, `azw3`, `fb2`, `cbz`, `cbr`, `xps`, `djvu`, `djv`
- Structured formats: `json`, `toml`, `yaml`, `yml`, `ini`, `properties`
- Spreadsheet support: `xlsx`, `xls`, `ods`, `csv`, `tsv`
- Image support: `png`, `jpg`, `jpeg`, `webp`, `svg`, `gif`
- Reader-first layout, focus mode, reading scale presets, recent reopen, bookmarks, cross-document search
- Electron and Tauri packaging from the same codebase

## Harness Engineering In This Repo

This project is not just “built with AI assistance”. It is organized as a harness system for long-running agent work:

- [`AGENTS.md`](./AGENTS.md): operating loop, guardrails, and repo context map
- [`docs/contracts/`](./docs/contracts/): feature contracts with scope, non-goals, verification, and failure conditions
- [`docs/exec-plans/`](./docs/exec-plans/): bounded execution plans for each delivery wave
- [`docs/artifacts/progress-log.md`](./docs/artifacts/progress-log.md): structured progress, evidence, risks, and next steps
- [`scripts/check-harness-structure.ps1`](./scripts/check-harness-structure.ps1): harness structure validation

The working loop is explicit:

1. Read repo-grounded context.
2. Write or refresh a contract and execution plan.
3. Implement one bounded feature chunk.
4. Verify with executable checks before claiming completion.
5. Record artifacts and risks for the next session.

## Stack

- Frontend: Vite + TypeScript
- Desktop packaging: Electron + Tauri
- Parsing dependencies: `mammoth`, `xlsx`, `jszip`, `yaml`, `smol-toml`, `marked`, `dompurify`

## Local Development

```powershell
npm install
npm run dev
```

## Verification

```powershell
npm run lint
npm run test
npm run build
```

Desktop packaging:

```powershell
npm run build:electron
npm run build:tauri
```

Packaged smoke verification:

```powershell
npm run smoke:packaged:quick
```

Template preview pack generation:

```powershell
npm run templates:generate
```

## Marketing Page

The repository includes a static GitHub Pages landing page in [`site/`](./site). It is intentionally restrained, Claude-inspired, and focuses on one message: this is a real product delivered through harness engineering rather than a one-off prototype.

## Repository Notes

- App source: [`src/`](./src)
- Electron runtime: [`electron/`](./electron)
- Tauri runtime: [`src-tauri/`](./src-tauri)
- Sample templates: [`public/templates/`](./public/templates)
- Pages workflow: [`.github/workflows/pages.yml`](./.github/workflows/pages.yml)
