param(
  [Parameter(Mandatory = $true)]
  [string]$RepoPath,
  [switch]$Apply,
  [switch]$Force,
  [switch]$ConfirmOverwrite,
  [switch]$OverwriteAgents,
  [switch]$Json
)

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$NodeArgs = @("$ScriptDir\scaffold-ai-context.mjs", "--repo", $RepoPath)
if ($Apply) { $NodeArgs += "--apply" }
if ($Force) { $NodeArgs += "--force" }
if ($ConfirmOverwrite) { $NodeArgs += "--confirm-overwrite" }
if ($OverwriteAgents) { $NodeArgs += "--overwrite-agents" }
if ($Json) { $NodeArgs += "--json" }

& node @NodeArgs
exit $LASTEXITCODE
