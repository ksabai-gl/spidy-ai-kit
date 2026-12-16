# Cloud Deployment Guide

Deploy the Spidy AI Kit Dashboard to Netlify or Vercel for free, with local agent access.

## Prerequisites

- Git repository with Spidy AI Kit
- GitHub account (for connecting to Netlify/Vercel)
- Local agent running (`npm run agent`)
- Cloudflare Tunnel set up (`wrangler tunnel create spidy-ai-kit-agent`)

## Option 1: Deploy to Netlify (Recommended)

### Step 1: Connect GitHub to Netlify

1. Go to [netlify.com](https://netlify.com)
2. Click "Sign up" and choose "GitHub"
3. Authorize Netlify to access your GitHub account
4. Click "New site from Git"
5. Select your repository

### Step 2: Configure Build Settings

Netlify automatically detects `netlify.toml` in your repo:

- **Build command:** `echo 'Dashboard ready'` (no build needed)
- **Publish directory:** `dashboard/public`
- **Environment variables:** Already configured in `netlify.toml`

Click "Deploy site" - deployment starts automatically.

### Step 3: Get Your Site URL

After deployment completes:
- Your site URL appears at the top (e.g., `https://spidy-abc123.netlify.app`)
- You can customize the domain in Netlify dashboard
- Copy this URL for the next step

### Step 4: Configure Agent Connection

Set the agent to connect to your cloud dashboard:

```bash
export CLOUD_DASHBOARD_URL="wss://spidy-abc123.netlify.app/agent-connect"
npm run agent
```

**Keep agent running in a terminal.** It will automatically reconnect if it disconnects.

### Step 5: Configure Tunnel

In another terminal, expose the agent locally:

```bash
wrangler tunnel run --url http://localhost:4477
```

This creates a public URL for your local agent.

### Step 6: Test

1. Open your Netlify dashboard URL in a browser
2. Check the connection indicator (top-left)
3. Try listing repositories or reading files
4. If it works, you're done! 🎉

---

## Option 2: Deploy to Vercel

### Step 1: Connect GitHub to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "Sign up" and choose "GitHub"
3. Authorize Vercel to access your repository
4. Select your repository to import
5. Click "Import"

### Step 2: Configure Environment

Vercel auto-detects `vercel.json`:

- **Build output:** `dashboard/public`
- **Environment variables:** Set in Vercel dashboard

Go to **Settings → Environment Variables** and add:

```
REACT_APP_MODE=remote
REACT_APP_AGENT_URL=<your-tunnel-url>/agent-connect
```

### Step 3: Deploy

Click "Deploy" - your dashboard is live in seconds.

Your site URL appears as `https://<project>.vercel.app`

### Step 4: Setup Agent (same as Netlify)

```bash
export CLOUD_DASHBOARD_URL="wss://<project>.vercel.app/agent-connect"
npm run agent
```

```bash
wrangler tunnel run --url http://localhost:4477
```

---

## Post-Deployment: Keep Agent Running

The agent needs to run continuously for the cloud dashboard to work:

### Option A: Local Process Manager

**Using `pm2` (Node.js process manager):**

```bash
npm install -g pm2

# Start the agent
pm2 start "npm run agent" --name "spidy-agent"

# View logs
pm2 logs spidy-agent

# Restart on boot
pm2 startup
pm2 save
```

### Option B: Run in Background

**Terminal (macOS/Linux):**
```bash
nohup npm run agent > agent.log 2>&1 &
```

**Windows (cmd):**
```cmd
start npm run agent
```

### Option C: systemd Service (Linux)

Create `/etc/systemd/system/spidy-agent.service`:

```ini
[Unit]
Description=Spidy AI Kit Agent
After=network.target

[Service]
Type=simple
User=your-username
WorkingDirectory=/path/to/aiKit
Environment="CLOUD_DASHBOARD_URL=wss://your-dashboard.netlify.app/agent-connect"
ExecStart=/usr/bin/npm run agent
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl enable spidy-agent
sudo systemctl start spidy-agent
sudo systemctl status spidy-agent
```

---

## Configuration Reference

### Environment Variables

**Local Agent:**
```bash
CLOUD_DASHBOARD_URL=wss://your-dashboard.netlify.app/agent-connect
AGENT_PORT=4477  # Local port (default)
AGENT_LOG_LEVEL=info  # or 'debug'
```

**Cloud Dashboard (in Netlify/Vercel):**
```
REACT_APP_MODE=remote
REACT_APP_AGENT_URL=wss://your-tunnel-url/agent-connect
```

### Tunnel Configuration

**Cloudflare Tunnel:**
```bash
# Create tunnel (one-time)
wrangler tunnel create spidy-ai-kit-agent

# Run tunnel (every session)
wrangler tunnel run --url http://localhost:4477
```

**Tailscale (Alternative - more secure):**
```bash
tailscale serve web --localhost 4477
# Share the tailscale URL with the agent
```

---

## Troubleshooting

### "Agent can't connect"

**Problem:** Dashboard shows "Disconnected"

**Solution:**
1. Check agent is running: `npm run agent`
2. Check tunnel is active: `wrangler tunnel run --url http://localhost:4477`
3. Check environment variable: `echo $CLOUD_DASHBOARD_URL`
4. Check firewall allows WebSocket connections
5. Look at agent logs for errors

### "Dashboard won't load"

**Problem:** Blank page or loading forever

**Solution:**
1. Check deployment succeeded in Netlify/Vercel dashboard
2. Check browser console for errors (F12 → Console)
3. Check the site URL is correct
4. Clear browser cache and reload
5. Try different browser

### "File operations timeout"

**Problem:** Commands take too long or time out

**Solution:**
1. Check agent hasn't crashed (look at logs)
2. Increase timeout in `cloud-config.mjs`: `timeoutMs = 60000`
3. Restart agent: `npm run agent`
4. Check network latency to tunnel

### "Tunnel keeps disconnecting"

**Problem:** Agent loses connection after a few minutes

**Solution:**
1. Keep tunnel running in a persistent terminal
2. Use process manager (pm2) for auto-restart
3. Try Tailscale instead of Cloudflare Tunnel
4. Ensure machine doesn't sleep

---

## Security Checklist

- [ ] Dashboard uses HTTPS (automatic with Netlify/Vercel)
- [ ] Tunnel uses WSS (secure WebSocket)
- [ ] Agent validates all commands
- [ ] Firewall restricts tunnel access if possible
- [ ] No sensitive data in logs
- [ ] Agent runs on trusted network
- [ ] Regular updates applied to dependencies

---

## Performance Tips

1. **Cache-Control:** Static assets cached for 1 year
2. **CDN:** Netlify/Vercel provides global CDN
3. **Lazy Loading:** Dashboard lazy-loads features
4. **Connection Pooling:** Agent reuses tunnel connection
5. **Compression:** Gzip enabled automatically

---

## Custom Domain (Optional)

### Netlify Custom Domain

1. Go to Site settings → Domain management
2. Click "Add custom domain"
3. Enter your domain (e.g., `dashboard.example.com`)
4. Follow DNS configuration instructions
5. Enable automatic HTTPS

### Vercel Custom Domain

1. Go to Settings → Domains
2. Click "Add Domain"
3. Enter your domain
4. Update DNS records
5. Wait for verification

---

## Cost

- **Netlify Free Tier:** Unlimited deployments, bandwidth, users
- **Vercel Free Tier:** Unlimited deployments, included serverless functions
- **Cloudflare Tunnel:** Free (included with free account)

**Total Cost: $0 (free tier fully sufficient)**

---

## Next Steps

1. ✅ Deploy dashboard to Netlify or Vercel
2. ✅ Run agent and connect to cloud
3. ✅ Test file operations and commands
4. ✅ Set up automatic agent startup
5. ✅ Configure custom domain (optional)
6. ✅ Share dashboard URL with team

---

## Support

For deployment issues:
1. Check this guide's troubleshooting section
2. Read `CLOUD_DEPLOYMENT_STATUS.md` for architecture overview
3. Check agent logs: Enable debug mode with `AGENT_LOG_LEVEL=debug`
4. Check browser console (F12 → Console tab)

