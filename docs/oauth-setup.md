# OAuth Setup Guide

This guide explains how to configure OAuth for seamless authentication in the AI Kit dashboard, eliminating the need for manual token entry.

## Overview

The dashboard now supports GitHub OAuth, allowing users to authenticate without manually copying and pasting tokens. This provides:

- **Seamless login**: Users click "Login with GitHub" and authorize once
- **Automatic token management**: Tokens are securely stored and managed automatically
- **No manual entry**: Eliminates copy-paste of long token strings
- **Better security**: Tokens are generated for the app scope and stored securely

## Prerequisites

1. GitHub account with admin access to a GitHub App or OAuth application
2. Access to the AI Kit dashboard
3. Network connectivity to github.com

## Step 1: Create a GitHub OAuth Application

1. Go to [GitHub Settings → Developer settings → OAuth Apps](https://github.com/settings/developers)
   - Or navigate: GitHub → Settings → Developer settings → OAuth Apps

2. Click **New OAuth App** (or **Register a new application**)

3. Fill in the application details:
   - **Application name**: `AI Kit Dashboard` (or any descriptive name)
   - **Homepage URL**: `http://127.0.0.1:4477`
   - **Application description**: `OAuth login for local AI kit dashboard`
   - **Authorization callback URL**: `http://127.0.0.1:4477/oauth/callback`

4. Click **Register application**

5. You'll see your credentials:
   - **Client ID** (copy this)
   - **Client Secret** (click "Generate a new client secret" and copy it)

## Step 2: Configure Environment Variables

Set the OAuth credentials in your environment:

### Windows (PowerShell)

```powershell
$env:GITHUB_OAUTH_CLIENT_ID = "your_client_id_here"
$env:GITHUB_OAUTH_CLIENT_SECRET = "your_client_secret_here"
$env:GITHUB_OAUTH_REDIRECT_URI = "http://127.0.0.1:4477/oauth/callback"
```

### macOS/Linux (Bash)

```bash
export GITHUB_OAUTH_CLIENT_ID="your_client_id_here"
export GITHUB_OAUTH_CLIENT_SECRET="your_client_secret_here"
export GITHUB_OAUTH_REDIRECT_URI="http://127.0.0.1:4477/oauth/callback"
```

### Permanent Configuration

To make these persistent, add them to your shell profile:

**Windows (PowerShell Profile)**:

```powershell
# Edit $PROFILE
$env:GITHUB_OAUTH_CLIENT_ID = "your_client_id_here"
$env:GITHUB_OAUTH_CLIENT_SECRET = "your_client_secret_here"
```

**macOS/Linux (~/.bashrc or ~/.zshrc)**:

```bash
export GITHUB_OAUTH_CLIENT_ID="your_client_id_here"
export GITHUB_OAUTH_CLIENT_SECRET="your_client_secret_here"
```

## Step 3: Start the Dashboard

```bash
npm run dashboard
```

The dashboard will start and display the URL to open in your browser.

## Step 4: Login with GitHub

1. Open the dashboard URL in your browser
2. Navigate to the **Connections** tab
3. Click **Login with GitHub** button
4. You'll be redirected to GitHub to authorize the app
5. Review the requested permissions and click **Authorize**
6. You'll be redirected back to the dashboard with a success message
7. Your GitHub token is now saved securely

## OAuth Scopes

The OAuth app requests these GitHub scopes:

- **repo**: Full access to private and public repositories
- **read:org**: Read organization info
- **read:user**: Read user profile

These are the minimum required for the dashboard to:

- Review pull requests and read diffs
- Post review comments
- Access organization repositories

## Security Notes

✅ **What's secure**:

- Tokens are stored in `~/.ai-kit/integrations.env` with restricted file permissions (mode 600)
- Tokens are never sent back to the page (only last 4 characters displayed)
- OAuth state is verified to prevent CSRF attacks
- Communication happens over HTTPS to github.com

⚠️ **What to remember**:

- Never share your Client Secret publicly
- Don't commit secrets to git
- If you suspect a secret is compromised, regenerate it immediately in GitHub settings
- Tokens can be revoked anytime from GitHub Settings → Applications

## Troubleshooting

### "OAuth client secret not configured"

- Ensure `GITHUB_OAUTH_CLIENT_SECRET` environment variable is set
- Restart the dashboard after setting the variable

### "GitHub returned 401"

- The Client ID or Secret is incorrect
- Check that you've set the correct values from your OAuth app settings

### "Invalid OAuth state"

- The OAuth state expired (> 10 minutes)
- Try logging in again
- Check your system clock is correct

### "Failed to verify token"

- GitHub is unavailable
- Your network can't reach github.com
- Try again in a moment

## Token Refresh

GitHub OAuth tokens for user authentication are valid for 8 hours by default. The dashboard will automatically request a new token when needed.

If you want to manually re-authenticate:

1. Go to **Connections** tab
2. Click **Logout**
3. Click **Login with GitHub** again

## Advanced Configuration

### Custom Redirect URI

If your dashboard runs on a different host/port, update the redirect URI:

```bash
export GITHUB_OAUTH_REDIRECT_URI="https://your-custom-domain.com:4477/oauth/callback"
```

Then update the same URI in your GitHub OAuth app settings.

### Multiple Dashboard Instances

If running multiple dashboard instances, you can either:

1. Use the same OAuth app with different redirect URIs
2. Create separate OAuth apps for each instance

## FAQ

**Q: Do I need a personal access token anymore?**
A: No! OAuth replaces that. The token is automatically obtained and managed.

**Q: Can I use OAuth with GitHub Enterprise?**
A: Yes! You'll need to create an OAuth app in your GitHub Enterprise instance and set the appropriate base URLs.

**Q: What if I revoke the OAuth token?**
A: Simply log in again through the dashboard - a new token will be requested.

**Q: Is my token visible anywhere?**
A: Tokens are stored securely in `~/.ai-kit/integrations.env` with restricted permissions. Only the last 4 characters are shown in the UI.

---

For more help, see the [Integrations Guide](./integrations.md).
