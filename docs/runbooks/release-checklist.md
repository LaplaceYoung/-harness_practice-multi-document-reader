# Release Checklist

- Confirm `.gitignore` excludes local build caches and packaging outputs not meant for Git.
- Verify Git remote/upstream is configured before first push.
- Runtime boots from clean environment
- Key routes and APIs smoke-tested
- Lint/build/tests passed
- `npm run smoke:pages` passed before Pages publish
- GitHub Pages workflow exists and is committed
- GitHub Actions Pages deploy completed successfully after push
- Tauri packaging path is reproducible on the current machine, or the environment policy blocker is explicitly documented
- Docs updated for changed behavior
- Rollback path documented
