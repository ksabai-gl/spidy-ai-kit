import { $, $$, esc, icon, api, toast, load } from '../utils/index.js';

let globals = {};
export function setRouteGlobals(g) {
  globals = g;
}

export async function connections(view) {
  const { setTitle, route, openConnect, openGithubAccess, modal, openBrowser } = globals;

  setTitle('Connections', "Tokens for the kit's REST scripts, the GitHub CLI, and MCP servers");
  view.innerHTML = '<div class="card card-pad"><div class="skeleton"></div><div class="skeleton mt"></div></div>';

  let data = await api('integrations');
  const draw = () => {
    const sv = data.services;
    const { mcp } = data;
    const TRANSPORT_TEXT = {
      rest: ['REST (default)', 'The kit reads GitHub over REST'],
      mcp: ['MCP server', 'Only if you set up a GitHub MCP server'],
      both: ['Both', "Uses what's available"]
    };
    const WHERE = (m) => (m.tool === 'claude' ? 'Claude Code' : 'Cursor or Copilot');
    const card = (k) => {
      const st = sv[k];
      const def = data.defs[k];
      return `<div class="card"><div class="card-head"><h2>${esc(def.label)}</h2>${st.connected ? '<span class="chip ok">Connected</span>' : '<span class="chip">Not connected</span>'}<div class="right">${k === 'github' ? '<button class="btn sm" id="gh-access">Accounts & repos</button>' : ''}${st.connected ? `<button class="btn sm" data-test="${k}">Test</button><button class="btn sm" data-connect="${k}">Change</button><button class="btn sm danger" data-disconnect="${k}">Disconnect</button>` : `<button class="btn sm primary" data-connect="${k}">${icon('plug')} Connect</button>`}</div></div><div class="card-pad"><div class="kv"><div>Used for</div><div>${esc(def.used)}</div>${st.host ? `<div>Address</div><div class="mono small">${esc(st.host)}</div>` : ''}${st.email ? `<div>Email</div><div>${esc(st.email)}</div>` : ''}${st.token ? `<div>Token</div><div><span class="mono">${esc(st.token)}</span>${st.sharedToken ? ' <span class="muted small">(the Jira token)</span>' : ''}</div>` : ''}<div>Kit commands use</div><div><div class="seg" data-transport="${k}">${['rest', 'both', 'mcp'].map((t) => `<button class="${st.transport === t ? 'on' : ''}" data-t="${t}">${TRANSPORT_TEXT[t][0]}${t === 'rest' ? ' ★' : ''}</button>`).join('')}</div><div class="muted small" style="margin-top:4px">${esc(TRANSPORT_TEXT[st.transport][1])}</div></div></div><div class="muted small" id="res-${k}"></div></div></div>`;
    };

    const { gh } = data;
    const ghMcpOn = mcp.filter((m) => m.github && m.on);
    view.innerHTML = `<div class="notice brand mb">${icon('lock')}<div>Tokens are saved only on this computer, in <code>${esc(data.envFile)}</code>. The page never shows a saved token again.</div></div>${data.githubAuth ? `<div class="notice ${data.githubAuth.problems.length ? 'warn' : 'brand'} mb">${icon(data.githubAuth.problems.length ? 'warn' : 'check')}<div><b>Kit commands use ${esc(data.githubAuth.ok ? data.githubAuth.label : 'no GitHub token')}${data.githubAuth.login ? ` (${esc(data.githubAuth.login)})` : ''}.</b> <a href="#" id="auth-recheck">Check again</a></div></div>` : ''}${ghMcpOn.length && sv.github.connected ? `<div class="notice warn mb">${icon('info')}<div>A GitHub MCP server is on. The kit already reads GitHub over REST, so you can turn the MCP server off below to save tokens.</div></div>` : ''}<h2 class="mb">Tools the kit uses</h2><div class="stack">${['github', 'jira', 'confluence'].map(card).join('')}</div><div class="card mt"><div class="card-head"><h2>GitHub CLI (gh)</h2>${!gh.installed ? '<span class="chip warn">Not installed</span>' : gh.loggedIn ? `<span class="chip ok">Logged in as ${esc(gh.account)}</span>` : '<span class="chip warn">Not logged in</span>'}<div class="right">${gh.installed && sv.github.connected ? '<button class="btn sm" id="gh-login">Log gh in with the saved token</button>' : ''}</div></div><div class="card-pad muted">${gh.installed ? 'The review scripts use <code>gh</code> for the PR diff and for posting comments. You can also log it in yourself with <code>gh auth login</code> in a terminal.' : 'Install GitHub CLI from <a href="https://cli.github.com" target="_blank" rel="noopener">cli.github.com</a>; the review scripts use it for the PR diff and for posting comments.'}</div></div><div class="card mt"><div class="card-head"><h2>MCP servers</h2><span class="muted small">Each server that is on adds its tool list to every chat</span></div>${mcp.length ? `<table><thead><tr><th>Server</th><th>Where</th><th>Connects to</th><th></th><th class="num">On / off</th></tr></thead><tbody>${mcp.map((m) => `<tr><td><b>${esc(m.name)}</b>${m.github ? ' <span class="chip brand">GitHub</span>' : ''}</td><td class="small">${esc(WHERE(m))}</td><td class="mono small">${esc(m.kind)}</td><td>${m.hasSecret ? '<span class="chip outline">token inside</span>' : ''}</td><td class="num">${m.readOnly ? '<span class="muted small">in repo</span>' : `<button class="switch ${m.on ? 'on' : ''}" data-mcp="${esc(m.id)}" title="${m.on ? 'Turn off' : 'Turn on'}" aria-pressed="${m.on}"><i></i></button>`}</td></tr>`).join('')}</tbody></table>` : `<div>${icon('plug')} No MCP servers found</div>`}</div>`;

    $$('[data-connect]', view).forEach((b) => (b.onclick = () => openConnect(b.dataset.connect)));
    if ($('#gh-access'))
      $('#gh-access').onclick = () =>
        openGithubAccess({ onDone: async () => ((data = await api('integrations?fresh=1')), draw()) });
    if ($('#auth-recheck'))
      $('#auth-recheck').onclick = async (e) => {
        e.preventDefault();
        data = await api('integrations?fresh=1');
        draw();
        toast('GitHub tokens checked');
      };
    $$('[data-test]', view).forEach(
      (b) =>
        (b.onclick = async () => {
          const out = $(`#res-${b.dataset.test}`);
          out.style.padding = '0 20px 14px';
          out.textContent = 'Testing…';
          try {
            const r = await api('integrations/test', { body: { service: b.dataset.test } });
            out.innerHTML = `<span style="color:var(--ok)">${esc(r.message)}</span>${r.warning ? ` <span style="color:var(--warn)">${esc(r.warning)}</span>` : ''}`;
          } catch (e) {
            out.innerHTML = `<span style="color:var(--bad)">${esc(e.message)}</span>`;
          }
        })
    );
  };

  draw();
}
