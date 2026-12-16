# Cloud Deployment Architecture Plan

## Overview
Split the Spidy AI Kit dashboard into a cloud-hosted UI and a local agent that handles filesystem/CLI access.

## Architecture

```
┌─────────────────────────────────────────┐
│         Cloud Hosting (Netlify/Vercel)  │
│  ┌────────────────────────────────────┐ │
│  │   Frontend UI (React/Vanilla JS)   │ │
│  │   - dashboard/public/ files        │ │
│  │   - WebSocket client               │ │
│  │   - Makes API calls to local agent │ │
│  └────────────────────────────────────┘ │
└─────────────────────────────────────────┘
                    ↕ (WebSocket/REST)
┌─────────────────────────────────────────┐
│      Local Network (Your Machine)       │
│  ┌────────────────────────────────────┐ │
│  │    Agent Connector (Node.js)       │ │
│  │  - dashboard/agent-connector.mjs   │ │
│  │  - Persistent process              │ │
│  │  - Handles CLI execution           │ │
│  │  - File access                     │ │
│  │  - Communicates with cloud UI      │ │
│  └────────────────────────────────────┘ │
│                    ↓                     │
│  ┌────────────────────────────────────┐ │
│  │      Local Resources               │ │
│  │  - File system (repos, files)      │ │
│  │  - Claude CLI                      │ │
│  │  - Bash/PowerShell                 │ │
│  │  - Git commands                    │ │
│  │  - Node.js runtime                 │ │
│  └────────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

## Implementation Steps

### Phase 1: Create Local Agent (dashboard/agent-connector.mjs)
- [ ] WebSocket server that connects to cloud
- [ ] Handle actions: read-file, run-command, claude-command, list-repos
- [ ] Reconnect logic with exponential backoff
- [ ] Request/response pattern with IDs

### Phase 2: Refactor Server for Dual Mode
- [ ] Split dashboard/server.mjs into modules:
  - `server-core.mjs` - Core logic (actions, repos, reviews)
  - `server-local.mjs` - Local-only mode (current)
  - `server-remote-api.mjs` - Remote API mode (for cloud UI)

### Phase 3: Create Cloud UI
- [ ] Extract dashboard/public/ as standalone app
- [ ] Add WebSocket client
- [ ] Convert server-side calls to API calls
- [ ] Update build scripts for Netlify/Vercel

### Phase 4: Setup & Deployment
- [ ] Configure Cloudflare Tunnel on local machine
- [ ] Deploy UI to Netlify
- [ ] Create setup guide
- [ ] Environment config (tunnel URL, API keys)

## Files to Create/Modify

### New Files
- `dashboard/agent-connector.mjs` - Local agent (200-300 lines)
- `dashboard/server-core.mjs` - Shared logic (extracted from server.mjs)
- `dashboard/server-remote-api.mjs` - Express API for cloud (300-400 lines)
- `dashboard/public/ws-client.mjs` - WebSocket communication
- `docs/CLOUD_DEPLOYMENT.md` - User guide
- `scripts/setup-tunnel.mjs` - Cloudflare Tunnel setup helper

### Modified Files
- `dashboard/server.mjs` - Conditional logic for local vs remote mode
- `dashboard/public/index.html` - Load ws-client
- `dashboard/public/app.js` - API calls instead of server calls
- `package.json` - New agent start script

## Configuration

### Environment Variables
```bash
# Local agent
CLOUD_DASHBOARD_URL=https://your-dashboard.netlify.app
AGENT_PORT=4477
AGENT_LOG_LEVEL=info

# Cloud UI
REACT_APP_AGENT_URL=wss://tunnel-url.example.com
REACT_APP_MODE=remote
```

### Tunnel Setup (Cloudflare)
```bash
wrangler tunnel create spidy-ai-kit-agent
# Returns tunnel URL like: https://spidy-123abc.trycloudflare.com
```

## Security Considerations

1. **WebSocket Authentication**
   - One-time connection key (like current dashboard)
   - Same-origin checks
   - Custom X-Agent-Key header

2. **Command Execution**
   - Whitelist allowed commands
   - No shell metacharacters
   - Sandbox file access to repo folders only

3. **Sensitive Data**
   - Don't log credentials
   - Redact API keys in responses
   - HTTPS for tunnel

## Timeline Estimate

| Phase | Tasks | Effort | Duration |
|-------|-------|--------|----------|
| 1 | Agent + WebSocket | Medium | 4-6 hrs |
| 2 | Server refactoring | High | 6-8 hrs |
| 3 | Cloud UI | Medium | 4-6 hrs |
| 4 | Setup & docs | Low | 2-3 hrs |
| **Total** | | | **16-23 hrs** |

## Success Criteria

- [ ] Local agent connects to cloud UI via WebSocket
- [ ] Can list repos from cloud UI
- [ ] Can read files from cloud UI
- [ ] Can execute Claude CLI commands from cloud UI
- [ ] Tunnel automatically reconnects after disconnect
- [ ] Dashboard works in both local and cloud modes
- [ ] User guide complete

## Next Steps

1. Start with Phase 1: Create agent-connector.mjs
2. Test agent locally with mock cloud
3. Continue with Phase 2 refactoring
