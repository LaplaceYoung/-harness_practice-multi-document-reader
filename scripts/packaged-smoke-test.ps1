param(
  [string]$ElectronInstaller = "dist-electron\\harness-multi-document-reader Setup 0.1.0.exe",
  [string]$TauriMsi = "",
  [switch]$SkipInstall,
  [int]$LaunchSeconds = 5
)

$ErrorActionPreference = "Stop"

function Resolve-FirstExistingPath {
  param([string[]]$Candidates)

  foreach ($candidate in $Candidates) {
    if ([string]::IsNullOrWhiteSpace($candidate)) {
      continue
    }
    if (Test-Path -Path $candidate) {
      return (Resolve-Path -Path $candidate).Path
    }
  }

  return $null
}

function Start-LaunchSmoke {
  param(
    [string]$Name,
    [string[]]$Candidates,
    [int]$Seconds
  )

  $target = Resolve-FirstExistingPath -Candidates $Candidates
  if (-not $target) {
    throw "No launch target found for $Name."
  }

  $process = Start-Process -FilePath $target -PassThru
  Start-Sleep -Seconds $Seconds

  $alive = -not $process.HasExited
  if ($alive) {
    Stop-Process -Id $process.Id -Force
  }

  if (-not $alive) {
    throw "$Name launch smoke failed: process exited too early ($target)."
  }

  return [PSCustomObject]@{
    Name = $Name
    Target = $target
    Alive = $alive
  }
}

Write-Output "[Smoke] Packaged smoke test started. SkipInstall=$SkipInstall LaunchSeconds=$LaunchSeconds"

$repoRoot = (Resolve-Path -Path (Join-Path $PSScriptRoot "..")).Path
$defaultTauriMsiCandidates = @(
  (Join-Path $repoRoot "target-local\\tauri\\release\\bundle\\msi\\harness-multi-document-reader_0.1.0_x64_en-US.msi"),
  (Join-Path $repoRoot ".cargo-target\\tauri\\release\\bundle\\msi\\harness-multi-document-reader_0.1.0_x64_en-US.msi"),
  "E:\\EnvConfig\\rust_target\\release\\bundle\\msi\\harness-multi-document-reader_0.1.0_x64_en-US.msi"
)
$resolvedTauriMsi = if ([string]::IsNullOrWhiteSpace($TauriMsi)) {
  Resolve-FirstExistingPath -Candidates $defaultTauriMsiCandidates
} else {
  Resolve-FirstExistingPath -Candidates @($TauriMsi)
}

if (-not $SkipInstall) {
  if (Test-Path -Path $ElectronInstaller) {
    $electronSetup = (Resolve-Path -Path $ElectronInstaller).Path
    Write-Output "[Smoke] Installing Electron package: $electronSetup"
    Start-Process -FilePath $electronSetup -ArgumentList "/S" -PassThru -Wait | Out-Null
  } else {
    Write-Warning "Electron installer not found: $ElectronInstaller"
  }

  if ($resolvedTauriMsi) {
    $tauriSetup = $resolvedTauriMsi
    Write-Output "[Smoke] Installing Tauri MSI: $tauriSetup"
    Start-Process -FilePath "msiexec.exe" -ArgumentList "/i `"$tauriSetup`" /qn /norestart" -PassThru -Wait | Out-Null
  } else {
    Write-Warning "Tauri MSI not found in configured candidates."
  }
}

$electronTargets = @(
  "$env:LOCALAPPDATA\\Programs\\harness-multi-document-reader\\harness-multi-document-reader.exe",
  "dist-electron\\win-unpacked\\harness-multi-document-reader.exe"
)

$tauriTargets = @(
  "$env:LOCALAPPDATA\\harness-multi-document-reader\\harness-multi-document-reader.exe",
  "$env:ProgramFiles\\harness-multi-document-reader\\harness-multi-document-reader.exe",
  (Join-Path $repoRoot "target-local\\tauri\\release\\harness-multi-document-reader.exe"),
  (Join-Path $repoRoot ".cargo-target\\tauri\\release\\harness-multi-document-reader.exe"),
  "E:\\EnvConfig\\rust_target\\release\\harness-multi-document-reader.exe"
)

$results = @()
$results += Start-LaunchSmoke -Name "electron" -Candidates $electronTargets -Seconds $LaunchSeconds
$results += Start-LaunchSmoke -Name "tauri" -Candidates $tauriTargets -Seconds $LaunchSeconds

Write-Output "[Smoke] Running template regression tests..."
npm.cmd run test:templates
if ($LASTEXITCODE -ne 0) {
  throw "Template regression tests failed."
}

Write-Output "[Smoke] Packaged smoke test passed."
$results | Format-Table -AutoSize | Out-String | Write-Output
