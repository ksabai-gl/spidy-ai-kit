param(
  [Parameter(Mandatory = $true)]
  [string]$RepoPath,
  [string]$Profile,
  [switch]$Apply,
  [switch]$Force,
  [switch]$ConfirmOverwrite,
  [switch]$OverwriteAgents,
  [switch]$Json,
  [switch]$Yes,
  [string]$BuildSystem,
  [string]$Base
)

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$NodeArgs = @("$ScriptDir\scaffold-ai-context.mjs", "--repo", $RepoPath)
if ($Profile) { $NodeArgs += @("--profile", $Profile) }
if ($Apply) { $NodeArgs += "--apply" }
if ($Force) { $NodeArgs += "--force" }
if ($ConfirmOverwrite) { $NodeArgs += "--confirm-overwrite" }
if ($OverwriteAgents) { $NodeArgs += "--overwrite-agents" }
if ($Json) { $NodeArgs += "--json" }
if ($Yes) { $NodeArgs += "--yes" }
if ($BuildSystem) { $NodeArgs += @("--build-system", $BuildSystem) }
if ($Base) { $NodeArgs += @("--base", $Base) }

& node @NodeArgs
exit $LASTEXITCODE
