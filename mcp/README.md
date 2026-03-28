# MCP Configuration

- `servers.example.toml`: template committed to repo.
- Keep machine-specific secrets out of repo.
- If needed, create `servers.local.toml` locally and do not commit.
- Long-running evaluator runs assume `playwright` and filesystem access are available.
- Contract files and handoff artifacts are designed to be read through filesystem MCP instead of being pasted into prompts.
- The standard long-running session should read the progress log and feature list through filesystem access before touching code.
