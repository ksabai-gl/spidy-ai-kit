# OAuth Quick Start

Get seamless GitHub authentication in 2 minutes.

## 1️⃣ Create GitHub OAuth App

1. Go to https://github.com/settings/developers
2. Click **OAuth Apps** → **New OAuth App**
3. Fill in:
   - **Name**: `AI Kit Dashboard` (or any descriptive name)
   - **Homepage**: `http://127.0.0.1:4477`
   - **Callback URL**: `http://127.0.0.1:4477/oauth/callback`
4. Copy **Client ID** and **Client Secret**

## 2️⃣ Set Environment Variables

**Windows (PowerShell)**:

```powershell
$env:GITHUB_OAUTH_CLIENT_ID = "paste_your_client_id"
$env:GITHUB_OAUTH_CLIENT_SECRET = "paste_your_client_secret"
```

**macOS/Linux (Bash)**:

```bash
export GITHUB_OAUTH_CLIENT_ID="paste_your_client_id"
export GITHUB_OAUTH_CLIENT_SECRET="paste_your_client_secret"
```

## 3️⃣ Start Dashboard

```bash
npm run dashboard
```

## 4️⃣ Login

1. Open the dashboard URL in your browser
2. Click **Login with GitHub** button
3. Authorize the app
4. ✅ Done! No more token copying.

---

## What This Does

- ✅ No manual token entry
- ✅ Tokens stored securely
- ✅ One-click login
- ✅ Automatic token management

## Need Help?

See [oauth-setup.md](./oauth-setup.md) for detailed instructions and troubleshooting.
