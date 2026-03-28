param(
  [string]$ConfigPath = "$env:USERPROFILE\.codex\config.toml"
)

$ErrorActionPreference = 'Stop'

if (-not (Test-Path $ConfigPath)) {
  throw "Config not found: $ConfigPath"
}

$timestamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$backup = "$ConfigPath.bak-$timestamp"
Copy-Item $ConfigPath $backup -Force

$originalContent = Get-Content -Path $ConfigPath -Raw -Encoding UTF8
$content = $originalContent

$projectHeader = "[projects.'\\?\F:\harness_test']"
$projectTrustLine = 'trust_level = "trusted"'

# Deduplicate existing project block if it was appended multiple times.
$lines = $content -split "`r?`n"
$deduped = New-Object System.Collections.Generic.List[string]
$seenProjectBlock = $false
for ($i = 0; $i -lt $lines.Length; $i++) {
  $line = $lines[$i]
  if ($line -eq $projectHeader -and $i + 1 -lt $lines.Length -and $lines[$i + 1] -eq $projectTrustLine) {
    if (-not $seenProjectBlock) {
      $deduped.Add($line)
      $deduped.Add($lines[$i + 1])
      $seenProjectBlock = $true
    }
    $i++
    continue
  }
  $deduped.Add($line)
}
$content = ($deduped -join "`r`n")

$partsToAppend = @()

if ($content -notlike "*$projectHeader*") {
  $partsToAppend += @"

[projects.'\\?\F:\harness_test']
trust_level = "trusted"
"@
}

$skillPaths = @(
  "F:\harness_test\\.codex\\skills\\harness-orchestrator\\SKILL.md",
  "F:\harness_test\\.codex\\skills\\harness-pr-review\\SKILL.md",
  "F:\harness_test\\.codex\\skills\\harness-garbage-collector\\SKILL.md"
)

foreach ($skillPath in $skillPaths) {
  if ($content -notlike "*${skillPath}*") {
    $partsToAppend += @"

[[skills.config]]
path = '$skillPath'
enabled = true
"@
  }
}

if ($content -notmatch "\[mcp_servers\.filesystem-harness\]") {
  $partsToAppend += @"

[mcp_servers.filesystem-harness]
command = "npx"
args = ["-y", "@modelcontextprotocol/server-filesystem", "F:\\harness_test"]
startup_timeout_sec = 30
"@
}

if ($partsToAppend.Count -eq 0 -and $content -eq $originalContent) {
  Write-Output "No changes needed. Backup created at: $backup"
  exit 0
}

$newContent = ($content.TrimEnd() + "`r`n") + ($partsToAppend -join "`r`n") + "`r`n"
Set-Content -Path $ConfigPath -Value $newContent -Encoding UTF8

Write-Output "Updated: $ConfigPath"
Write-Output "Backup: $backup"
Write-Output "Applied blocks: $($partsToAppend.Count)"
