param(
  [Parameter(Mandatory = $true)]
  [string]$RepoPath,
  [switch]$Apply,
  [switch]$Force,
  [switch]$Json
)

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$NodeArgs = @("$ScriptDir\scaffold-ai-context.mjs", "--repo", $RepoPath)
if ($Apply) { $NodeArgs += "--apply" }
if ($Force) { $NodeArgs += "--force" }
if ($Json) { $NodeArgs += "--json" }

& node @NodeArgs
exit $LASTEXITCODE
