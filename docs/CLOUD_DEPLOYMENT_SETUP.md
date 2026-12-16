# Cloud Deployment Setup Guide

## Overview

This guide helps you set up the Spidy AI Kit to run with the cloud UI hosted on Netlify/Vercel and a local agent managing filesystem/CLI access.

## Quick Start

### Step 1: Install Dependencies

```bash
npm install
```

This installs the `ws` (WebSocket) package needed for the agent.

### Step 2: Set Up Local Tunnel

The local agent needs to be accessible from the cloud. We'll use Cloudflare Tunnel (free).

#### Install Cloudflare Wrangler

```bash
npm install -g wrangler
# or use: brew install wrangler (macOS)
```

#### Create Tunnel

```bash
wrangler tunnel create spidy-ai-kit-agent
# Output: https://spidy-123abc.trycloudflare.com
# Copy this URL - you'll need it later
```

### Step 3: Start Local Agent

In one terminal, start the agent:

```bash
# Terminal 1
npm run agent
```

You should see:
```
[...] ✅ 🚀 Spidy AI Kit Local Agent Starting
[...] ℹ️  Cloud URL: wss://localhost:3000/agent-connect
[...] ℹ️  Agent ready. Waiting for cloud dashboard connection...
```

### Step 4: Keep Tunnel Active

In another terminal, run the tunnel:

```bash
# Terminal 2
wrangler tunnel run --url http://localhost:4477
```

This proxies `http://localhost:4477` to a public URL.

### Step 5: Configure Agent URL

Set the agent to connect to the cloud dashboard:

```bash
# Replace with your actual cloud dashboard URL
export CLOUD_DASHBOARD_URL="wss://your-dashboard.netlify.app/agent-connect"

# Then start the agent
npm run agent
```

---

## Configuration

### Environment Variables

**Local Agent** (`dashboard/agent-connector.mjs`):
- `CLOUD_DASHBOARD_URL` - WebSocket URL of cloud dashboard (required when deployed)
- `AGENT_PORT` - Local port (default: 4477)
- `AGENT_LOG_LEVEL` - Log level: `info` or `debug` (default: info)

**Cloud UI** (`dashboard/public/`):
- `REACT_APP_AGENT_URL` - WebSocket URL to local agent
- `REACT_APP_MODE` - Set to `remote` for cloud mode

### Local Testing

**Without tunnel** (both on same machine):

```bash
# Terminal 1 - Agent
export CLOUD_DASHBOARD_URL="ws://localhost:3001"
npm run agent

# Terminal 2 - Dashboard (future)
npm run dashboard
```

**With tunnel** (cloud UI accessing local agent):

```bash
# Terminal 1 - Tunnel
wrangler tunnel run --url http://localhost:4477

# Terminal 2 - Agent
export CLOUD_DASHBOARD_URL="wss://your-cloud-dashboard.netlify.app/agent-connect"
npm run agent

# Terminal 3 - Open cloud dashboard in browser
# https://your-cloud-dashboard.netlify.app
```

---

## Architecture Modes

### Mode 1: Pure Local (Current Dashboard)

```
Browser on localhost:4477
        ↓
Dashboard Server (server.mjs)
        ↓
Direct filesystem & CLI access
```

**Usage:**
```bash
npm run dashboard
```

### Mode 2: Cloud UI + Local Agent (Future)

```
Cloud Dashboard (Netlify/Vercel)
        ↕ WebSocket (via tunnel)
Local Agent (agent-connector.mjs)
        ↓
Local filesystem & CLI access
```

**Usage:**
```bash
npm run agent           # Terminal 1
wrangler tunnel run     # Terminal 2
# Open cloud dashboard URL in browser
```

---

## API Reference

### Agent Actions

The local agent supports these actions via WebSocket:

#### `ping`
Test connection
```javascript
await client.ping()
// Returns: { pong: true }
```

#### `read-file`
Read file contents
```javascript
await client.readFile('/path/to/file.txt')
// Returns: { path, content, size, lines }
```

#### `list-files`
List directory contents
```javascript
await client.listFiles('/path/to/dir')
// Returns: { path, files: [{name, type, path}, ...] }
```

#### `list-repos`
Find git repositories in root
```javascript
await client.listRepos('/Users/you/projects')
// Returns: { repos: [{name, path, branch, remote}, ...] }
```

#### `run-command`
Execute shell command
```javascript
await client.runCommand('ls -la', '/home/user', 30000)
// Returns: { stdout, stderr, code }
```

#### `claude-command`
Run Claude CLI
```javascript
await client.runClaudeCommand(['-p', 'Write a function'], '/repo')
// Returns: { stdout, stderr, code }
```

#### `git-command`
Run git command
```javascript
await client.runGitCommand(['status'], '/repo')
// Returns: { stdout, stderr, code }
```

#### `get-file-stats`
Get file metadata
```javascript
await client.getFileStats('/path/to/file')
// Returns: { path, size, modified, isDirectory, isFile }
```

---

## Troubleshooting

### Agent can't connect to cloud

**Problem:** `Error: Unable to connect to cloud dashboard`

**Solution:**
1. Verify `CLOUD_DASHBOARD_URL` is correct and accessible
2. Check tunnel is running: `wrangler tunnel run --url http://localhost:4477`
3. Ensure firewall allows WebSocket connections
4. Check browser console for errors

### Commands timing out

**Problem:** `Action timeout: read-file`

**Solution:**
1. Increase timeout in `AgentClient`: `await client.send(action, params, 60000)`
2. Check if agent is frozen or stuck
3. Restart agent: `npm run agent`

### Tunnel keeps disconnecting

**Problem:** Tunnel closes after a few minutes

**Solution:**
1. Add keep-alive: Ensure machine doesn't sleep
2. Use Tailscale instead: `tailscale serve web --localhost 4477`
3. Run in a tmux/screen session for stability

---

## Security Best Practices

1. **Firewall:** Restrict tunnel access with Cloudflare Access
2. **Commands:** Agent validates commands to prevent injection
3. **Paths:** File access restricted to repo directories
4. **Logs:** Never log sensitive data (tokens, passwords)
5. **HTTPS:** Always use HTTPS/WSS in production

---

## Next Steps

1. ✅ Install dependencies: `npm install`
2. ✅ Create tunnel: `wrangler tunnel create spidy-ai-kit-agent`
3. ⏳ Deploy UI to Netlify/Vercel (Phase 3)
4. ⏳ Update dashboard server for dual mode (Phase 2)
5. ⏳ Update UI to use WebSocket client (Phase 3)

---

## Support

For issues:
1. Check agent logs: Look for ❌ or ⚠️ messages
2. Enable debug logging: `AGENT_LOG_LEVEL=debug npm run agent`
3. Test agent locally: `curl http://localhost:4477`
4. Check tunnel status: `wrangler tunnel list`
