param(
  [string]$Root = "F:\harness_test"
)

$required = @(
  "AGENTS.md",
  "ARCHITECTURE.md",
  "DESIGN.md",
  "PLANS.md",
  "QUALITY_SCORE.md",
  "RELIABILITY.md",
  "SECURITY.md",
  "docs\README.md",
  "docs\contracts\README.md",
  "docs\contracts\templates\sprint-contract.md",
  "docs\contracts\feature-list.json",
  "docs\design-docs\index.md",
  "docs\exec-plans\README.md",
  "docs\exec-plans\tech-debt-tracker.md",
  "docs\artifacts\README.md",
  "docs\artifacts\templates\handoff.md",
  "docs\artifacts\progress-log.md",
  "docs\product-specs\index.md",
  "docs\harness-engineering\anthropic-long-running-patterns.md",
  "docs\runbooks\session-start-checklist.md",
  "scripts\init.example.sh",
  "mcp\servers.example.toml"
)

$missing = @()
foreach ($p in $required) {
  $full = Join-Path $Root $p
  if (-not (Test-Path $full)) { $missing += $p }
}

if ($missing.Count -gt 0) {
  Write-Output "Missing files:"
  $missing | ForEach-Object { Write-Output "- $_" }
  exit 1
}

Write-Output "Harness structure check: PASS"
