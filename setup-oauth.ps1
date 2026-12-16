#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Setup GitHub OAuth credentials for the AI Kit dashboard
.DESCRIPTION
    Interactive script to set GitHub OAuth environment variables
#>

Write-Host "GitHub OAuth Setup for AI Kit Dashboard" -ForegroundColor Cyan
Write-Host "======================================`n"

Write-Host "Before running this script, create a GitHub OAuth app:" -ForegroundColor Yellow
Write-Host "1. Go to: https://github.com/settings/developers"
Write-Host "2. Click 'OAuth Apps' → 'New OAuth App'"
Write-Host "3. Fill in:"
Write-Host "   - Application name: AI Kit Dashboard (or any descriptive name)"
Write-Host "   - Homepage URL: http://127.0.0.1:4477"
Write-Host "   - Authorization callback URL: http://127.0.0.1:4477/oauth/callback"
Write-Host "4. Copy your Client ID and Client Secret`n"

$clientId = Read-Host "Enter your GitHub OAuth Client ID"
$clientSecret = Read-Host "Enter your GitHub OAuth Client Secret (will be hidden)" -AsSecureString
$clientSecretPlain = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto([System.Runtime.InteropServices.Marshal]::SecureStringToCoTaskMemUnicode($clientSecret))

if (-not $clientId -or -not $clientSecretPlain) {
    Write-Host "Error: Both Client ID and Secret are required" -ForegroundColor Red
    exit 1
}

# Set environment variables for this session
$env:GITHUB_OAUTH_CLIENT_ID = $clientId
$env:GITHUB_OAUTH_CLIENT_SECRET = $clientSecretPlain
$env:GITHUB_OAUTH_REDIRECT_URI = "http://127.0.0.1:4477/oauth/callback"

Write-Host "`n✓ Environment variables set for this PowerShell session" -ForegroundColor Green

# Ask if user wants to make them permanent
$makePermanent = Read-Host "`nMake these variables permanent? (y/n)"
if ($makePermanent -eq 'y') {
    $profilePath = $PROFILE
    if (-not (Test-Path $profilePath)) {
        New-Item -Path $profilePath -ItemType File -Force | Out-Null
        Write-Host "Created PowerShell profile at: $profilePath"
    }

    $profileContent = Get-Content $profilePath -ErrorAction SilentlyContinue

    # Check if variables are already in profile
    if ($profileContent -match "GITHUB_OAUTH_CLIENT_ID") {
        Write-Host "Variables already in profile, updating..." -ForegroundColor Yellow
        $profileContent = $profileContent -replace '\$env:GITHUB_OAUTH_CLIENT_ID = ".*"', "`$env:GITHUB_OAUTH_CLIENT_ID = `"$clientId`""
        $profileContent = $profileContent -replace '\$env:GITHUB_OAUTH_CLIENT_SECRET = ".*"', "`$env:GITHUB_OAUTH_CLIENT_SECRET = `"$clientSecretPlain`""
    } else {
        # Add to profile
        if ($profileContent -and -not $profileContent.EndsWith("`n")) {
            $profileContent += "`n"
        }
        $profileContent += @"
`n# GitHub OAuth Configuration for AI Kit Dashboard
`$env:GITHUB_OAUTH_CLIENT_ID = "$clientId"
`$env:GITHUB_OAUTH_CLIENT_SECRET = "$clientSecretPlain"
`$env:GITHUB_OAUTH_REDIRECT_URI = "http://127.0.0.1:4477/oauth/callback"
"@
    }

    Set-Content -Path $profilePath -Value $profileContent
    Write-Host "✓ Variables added to PowerShell profile" -ForegroundColor Green
    Write-Host "  Profile: $profilePath" -ForegroundColor Gray
    Write-Host "  Restart PowerShell for changes to take effect`n" -ForegroundColor Yellow
} else {
    Write-Host "`nVariables are set for this session only" -ForegroundColor Yellow
    Write-Host "They will be lost when you close PowerShell" -ForegroundColor Gray
}

# Offer to restart dashboard
$restartDash = Read-Host "`nRestart the dashboard now? (y/n)"
if ($restartDash -eq 'y') {
    Write-Host "`nStopping running Node processes..." -ForegroundColor Cyan
    Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
    Start-Sleep -Seconds 2

    Write-Host "Starting dashboard..." -ForegroundColor Cyan
    Set-Location c:\aiKit
    npm run dashboard
} else {
    Write-Host "`nTo start the dashboard, run:" -ForegroundColor Cyan
    Write-Host "  cd c:\aiKit" -ForegroundColor Gray
    Write-Host "  npm run dashboard`n" -ForegroundColor Gray
}
