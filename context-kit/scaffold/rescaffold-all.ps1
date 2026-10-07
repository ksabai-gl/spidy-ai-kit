<#
.SYNOPSIS
  Re-run the ai-kit scaffold across every sibling repo.

.DESCRIPTION
  Discovers repos next to (or under) a chosen root, and applies the scaffold
  so every repo picks up the latest command files, hard-gate rules, and
  skills-lock version.

  NEVER hardcodes paths. Kit path and repos root are resolved from arguments,
  env vars, or the script location.

.PARAMETER KitPath
  Path to the ai-kit root (folder containing `context-kit/`). If
  omitted:
    1) uses $env:AI_KIT_PATH
    2) walks up from this script to find `context-kit/scaffold/`
    3) fails with a message

.PARAMETER ReposRoot
  Folder to scan for repos (each direct child folder = one repo). If omitted:
    1) uses $env:AI_CONTEXT_REPOS_ROOT
    2) uses the parent of the kit path
    3) fails with a message

.PARAMETER Repos
  Optional explicit list of repo folder names under ReposRoot. If omitted,
  every direct subfolder that has a `.git` folder is scanned.

.PARAMETER Apply
  Pass through to the scaffold (writes files). Without it: dry-run.

.PARAMETER Force
  Pass through --force --confirm-overwrite. Use with care.

.EXAMPLE
  ./rescaffold-all.ps1 -ReposRoot C:\ICIMS
  ./rescaffold-all.ps1 -ReposRoot C:\ICIMS -Apply
  ./rescaffold-all.ps1 -Repos person-spa,job-spa -Apply
#>
param(
  [string]$KitPath,
  [string]$ReposRoot,
  [string[]]$Repos,
  [switch]$Apply,
  [switch]$Force
)

$ErrorActionPreference = 'Stop'

function Resolve-KitPath {
  param([string]$Explicit)
  if ($Explicit) { return (Resolve-Path $Explicit).Path }
  if ($env:AI_KIT_PATH) { return (Resolve-Path $env:AI_KIT_PATH).Path }
  if ($env:AI_CONTEXT_KIT_PATH) { return (Resolve-Path $env:AI_CONTEXT_KIT_PATH).Path }
  # Walk up from this script
  $dir = Split-Path -Parent $PSCommandPath
  for ($i = 0; $i -lt 6; $i++) {
    $candidate = Join-Path $dir 'context-kit\scaffold\scaffold-ai-context.mjs'
    if (Test-Path $candidate) { return $dir }
    $parent = Split-Path -Parent $dir
    if (-not $parent -or $parent -eq $dir) { break }
    $dir = $parent
  }
  throw "Cannot resolve ai-kit path. Pass -KitPath, or set `$env:AI_KIT_PATH."
}

function Resolve-ReposRoot {
  param([string]$Explicit, [string]$KitPath)
  if ($Explicit) { return (Resolve-Path $Explicit).Path }
  if ($env:AI_CONTEXT_REPOS_ROOT) { return (Resolve-Path $env:AI_CONTEXT_REPOS_ROOT).Path }
  # Default: parent of the kit path (typical layout: <root>/ai-kit, <root>/other-repo)
  $parent = Split-Path -Parent $KitPath
  if ($parent -and (Test-Path $parent)) { return $parent }
  throw "Cannot resolve repos root. Pass -ReposRoot, or set `$env:AI_CONTEXT_REPOS_ROOT."
}

$kit = Resolve-KitPath -Explicit $KitPath
$root = Resolve-ReposRoot -Explicit $ReposRoot -KitPath $kit
$scaffold = Join-Path $kit 'context-kit\scaffold\scaffold-ai-context.mjs'

if (-not (Test-Path $scaffold)) {
  throw "Scaffold script not found at: $scaffold"
}

Write-Host ""
Write-Host "ai-kit : $kit"
Write-Host "Repos root     : $root"
Write-Host "Mode           : $(if ($Apply) { 'APPLY' } else { 'dry-run' })"
Write-Host ""

# Build target repo list
$targets = @()
if ($Repos -and $Repos.Count -gt 0) {
  foreach ($name in $Repos) {
    $p = Join-Path $root $name
    if (Test-Path $p) { $targets += $p } else { Write-Warning "Skip: $p not found" }
  }
} else {
  Get-ChildItem -Path $root -Directory | ForEach-Object {
    if (Test-Path (Join-Path $_.FullName '.git')) { $targets += $_.FullName }
  }
}

if ($targets.Count -eq 0) {
  Write-Warning "No repos to process."
  exit 0
}

Write-Host "Targets ($($targets.Count)):"
$targets | ForEach-Object { Write-Host "  - $_" }
Write-Host ""

$fail = @()
$skipped = @()
$manifests = @('package.json','pom.xml','build.gradle','settings.gradle','pyproject.toml','Cargo.toml','go.mod')

foreach ($repo in $targets) {
  # Skip the kit itself
  if ((Resolve-Path $repo).Path -eq (Resolve-Path $kit).Path) {
    Write-Host "=== $repo ===" -ForegroundColor DarkGray
    Write-Host "Skipped (this is the kit repo itself)" -ForegroundColor DarkGray
    $skipped += [pscustomobject]@{ Repo = $repo; Reason = 'kit repo itself' }
    Write-Host ""
    continue
  }
  # Skip non-code repos (no build manifest)
  $hasManifest = $false
  foreach ($m in $manifests) { if (Test-Path (Join-Path $repo $m)) { $hasManifest = $true; break } }
  if (-not $hasManifest) {
    Write-Host "=== $repo ===" -ForegroundColor DarkGray
    Write-Host "Skipped (no build manifest - not a code repo)" -ForegroundColor DarkGray
    $skipped += [pscustomobject]@{ Repo = $repo; Reason = 'no build manifest' }
    Write-Host ""
    continue
  }
  Write-Host "=== $repo ===" -ForegroundColor Cyan
  $args = @($scaffold, '--repo', $repo)
  if ($Apply) { $args += '--apply' }
  if ($Force) { $args += @('--force', '--confirm-overwrite') }
  try {
    & node @args
    if ($LASTEXITCODE -ne 0) { $fail += $repo }
  } catch {
    Write-Warning "Error on $repo : $_"
    $fail += $repo
  }
  Write-Host ""
}

$processed = $targets.Count - $skipped.Count
$succeeded = $processed - $fail.Count
Write-Host "Done. Success: $succeeded / $processed processed  (Skipped: $($skipped.Count), Failed: $($fail.Count))"
if ($skipped.Count -gt 0) {
  Write-Host "Skipped (expected - not code repos):" -ForegroundColor DarkGray
  $skipped | ForEach-Object { Write-Host "  - $($_.Repo)  [$($_.Reason)]" -ForegroundColor DarkGray }
}
if ($fail.Count -gt 0) {
  Write-Host "Failed:" -ForegroundColor Yellow
  $fail | ForEach-Object { Write-Host "  - $_" }
  exit 1
}
