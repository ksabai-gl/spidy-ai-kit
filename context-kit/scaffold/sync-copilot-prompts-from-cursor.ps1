$ErrorActionPreference = 'Stop'
$utf8 = [System.Text.UTF8Encoding]::new($false)

function Clean-Text([string]$t) {
  if ($null -eq $t) { return $t }
  $t = $t.Replace([string][char]0x2014, '-')
  $t = $t.Replace([string][char]0x2013, '-')
  $t = $t.Replace([string][char]0x2192, '->')
  $t = $t.Replace([string][char]0x201C, '"')
  $t = $t.Replace([string][char]0x201D, '"')
  $t = $t.Replace([string][char]0x2018, "'")
  $t = $t.Replace([string][char]0x2019, "'")
  $t = $t.Replace([string][char]0xFFFD, '')
  # Strip common 3-byte UTF-8 sequences mis-decoded as Windows-1252 (em dash etc.)
  $t = [regex]::Replace($t, "\u00E2\u0080[\u0093\u0094]", '-')
  $t = [regex]::Replace($t, "\u00E2\u0086\u0092", '->')
  $t = [regex]::Replace($t, "\u00E2\u0080[\u009C\u009D]", '"')
  $t = [regex]::Replace($t, "\u00E2\u0080[\u0098\u0099]", "'")
  return $t
}

function Get-Desc([string]$path) {
  if (-not (Test-Path $path)) { return $null }
  $raw = [System.IO.File]::ReadAllText($path)
  if ($raw -match "(?ms)description:\s*'([^']+)'") { return (Clean-Text $Matches[1]) }
  if ($raw -match '(?ms)description:\s*"([^"]+)"') { return (Clean-Text $Matches[1]) }
  return $null
}

function Write-Prompt([string]$promptPath, [string]$desc, [string]$cursorBody) {
  $descSafe = (Clean-Text $desc) -replace "'", "''"
  $body = (Clean-Text $cursorBody) -replace "`r`n", "`n" -replace "`r", "`n"
  $body = $body.TrimEnd() + "`n"
  $out = "---`nmode: 'agent'`ndescription: '$descSafe'`n---`n`n$body"
  $dir = Split-Path $promptPath
  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
  [System.IO.File]::WriteAllText($promptPath, $out, $utf8)
}

$sharedPrompts = 'C:\aiCk\context-kit\scaffold\template-packs\shared\.github\prompts'
Get-ChildItem $sharedPrompts -Filter '*.prompt.md' | ForEach-Object {
  $t = [System.IO.File]::ReadAllText($_.FullName)
  $fixed = Clean-Text $t
  if ($fixed -ne $t) {
    [System.IO.File]::WriteAllText($_.FullName, $fixed, $utf8)
    Write-Host "cleaned: $($_.Name)"
  }
}

$base = 'C:\aiCk\context-kit\scaffold\template-packs'
$renames = @(
  @{ Pack = 'spa-vitest-playwright'; Old = 'e2e-test-generator.prompt.md'; New = 'generate-e2e-tests.prompt.md'; Cursor = 'generate-e2e-tests.md'; Desc = 'Generate e2e tests (Playwright/Cypress/Selenium). Propose then stop.' },
  @{ Pack = 'dc-vitest'; Old = 'e2e-test-generator.prompt.md'; New = 'generate-e2e-tests.prompt.md'; Cursor = 'generate-e2e-tests.md'; Desc = 'Generate e2e tests for this DC pack. Propose then stop.' },
  @{ Pack = 'java-junit'; Old = 'e2e-test-generator.prompt.md'; New = 'generate-e2e-tests.prompt.md'; Cursor = 'generate-e2e-tests.md'; Desc = 'Generate e2e/API tests for Java pack. Propose then stop.' },
  @{ Pack = 'java-junit'; Old = 'unit-test-generator.prompt.md'; New = 'generate-unit-tests.prompt.md'; Cursor = 'generate-unit-tests.md'; Desc = 'Generate unit tests for Java pack. Propose then stop.' },
  @{ Pack = 'java-junit'; Old = 'integration-test-generator.prompt.md'; New = 'generate-integration-tests.prompt.md'; Cursor = 'generate-integration-tests.md'; Desc = 'Generate integration tests for Java pack. Propose then stop.' },
  @{ Pack = 'static-make-docker'; Old = 'e2e-test-generator.prompt.md'; New = 'generate-e2e-tests.prompt.md'; Cursor = 'generate-e2e-tests.md'; Desc = 'Generate e2e/manual verify notes for static pack.' },
  @{ Pack = 'static-make-docker'; Old = 'unit-test-generator.prompt.md'; New = 'generate-unit-tests.prompt.md'; Cursor = 'generate-unit-tests.md'; Desc = 'Unit tests for static pack (or N/A with evidence).' },
  @{ Pack = 'static-make-docker'; Old = 'integration-test-generator.prompt.md'; New = 'generate-integration-tests.prompt.md'; Cursor = 'generate-integration-tests.md'; Desc = 'Integration tests for static pack (or N/A with evidence).' }
)

foreach ($r in $renames) {
  $packRoot = Join-Path $base $r.Pack
  $oldPath = Join-Path $packRoot (Join-Path '.github\prompts' $r.Old)
  $newPath = Join-Path $packRoot (Join-Path '.github\prompts' $r.New)
  $cursorPath = Join-Path $packRoot (Join-Path '.cursor\commands' $r.Cursor)
  if (-not (Test-Path $cursorPath)) {
    Write-Host "SKIP missing cursor: $($r.Pack)/$($r.Cursor)"
    continue
  }
  $cursorBody = [System.IO.File]::ReadAllText($cursorPath)
  $desc = Get-Desc $oldPath
  if (-not $desc) { $desc = Get-Desc $newPath }
  if (-not $desc) { $desc = $r.Desc }
  Write-Prompt $newPath $desc $cursorBody
  if ((Test-Path $oldPath) -and ($oldPath -ne $newPath)) {
    Remove-Item $oldPath -Force
    Write-Host "renamed+synced: $($r.Pack)/$($r.Old) -> $($r.New)"
  } else {
    Write-Host "synced: $($r.Pack)/$($r.New)"
  }
}

foreach ($pack in @('java-junit', 'static-make-docker')) {
  $cursorPath = Join-Path $base "$pack\.cursor\commands\quality-gate.md"
  $promptPath = Join-Path $base "$pack\.github\prompts\quality-gate.prompt.md"
  if (Test-Path $cursorPath) {
    $desc = Get-Desc $promptPath
    if (-not $desc) { $desc = 'Run this pack quality gate. Report; stop if fail.' }
    Write-Prompt $promptPath $desc ([System.IO.File]::ReadAllText($cursorPath))
    Write-Host "synced: $pack/quality-gate.prompt.md"
  }
}

Write-Host 'PACK DONE'
