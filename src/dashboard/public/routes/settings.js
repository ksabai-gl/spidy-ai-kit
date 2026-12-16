import { $, $$, esc, icon, api, toast, load } from '../utils/index.js';

let globals = {};
let settingsTab = 's-general';
export function setRouteGlobals(g) {
  globals = g;
}

export async function settings(view) {
  const { S, setTitle, route, openBrowser } = globals;

  const d = S.data;
  const st = d.settings;
  setTitle('Settings', `Saved for your user only, in <code>${esc(st.settingsFile)}</code>`);

  const pathField = (id, label, value, help, kind) =>
    `<label class="field">${label}<div class="row" style="flex-wrap:nowrap"><input type="text" id="${id}" value="${esc(value || '')}" style="flex:1"><button type="button" class="btn sm" data-browse="${id}" data-kind="${kind}">${icon('folder')} Browse</button></div><span class="help">${help}</span></label>`;

  view.innerHTML = `<div class="settings"><nav class="settings-tabs">${[
    ['general', 'General'],
    ['appearance', 'Appearance'],
    ['folders', 'Folders & defaults'],
    ['project', 'Project'],
    ['ai', 'AI models'],
    ['saver', 'Token saver'],
    ['instr', 'Your instructions'],
    ['safety', 'Safety'],
    ['conn', 'Connections'],
    ['advanced', 'Advanced']
  ]
    .map(([k, l]) => `<a href="#" data-jump="s-${k}" class="${settingsTab === `s-${k}` ? 'on' : ''}">${l}</a>`)
    .join(
      ''
    )}</nav><div class="stack" style="flex:1;min-width:0"><div class="card card-pad" id="s-general"><h2>General</h2><div class="stack mt"><label class="check-row"><input type="checkbox" id="s-auto" ${st.autoRefresh !== false ? 'checked' : ''}><span><b>Auto refresh</b></span></label><label class="field" style="max-width:320px">Refresh every<select id="s-every">${[1, 2, 5, 10, 15, 30, 60].map((n) => `<option value="${n}" ${(st.refreshMinutes || 5) === n ? 'selected' : ''}>${n} minute${n === 1 ? '' : 's'}</option>`).join('')}</select></label></div></div><div class="card card-pad" id="s-appearance"><h2>Appearance</h2><p class="muted small" style="margin-top:4px">Saved for this browser. The button at the top right switches light / dark.</p></div><div class="card card-pad" id="s-folders"><h2>Folders & defaults</h2><div class="stack mt">${pathField('s-root', 'Repos folder', st.root, 'The folder that holds your repos.', 'dir')}${pathField('s-reports', 'Review reports folder', st.reportsDir, 'Where reviews write their PDFs.', 'dir')}</div></div><div class="card card-pad" id="s-project"><h2>Project</h2><p class="muted small">The active project decides the rule files and production hosts.</p></div><div class="card card-pad" id="s-ai"><h2>AI models</h2><p class="muted small">Which Claude model each kind of task uses.</p></div><div class="card card-pad" id="s-saver"><h2>Token saver</h2></div><div class="card card-pad" id="s-instr"><h2>Your instructions</h2></div><div class="card card-pad" id="s-safety"><h2>Safety</h2><div class="notice ok no-x">${icon('lock')}<div><b>Always on:</b> nothing started here commits, pushes, merges or posts to GitHub.</div></div></div><div class="card card-pad" id="s-conn"><h2>Connections</h2><p class="muted">Tokens and MCP servers are on their own page.</p><a class="btn" href="#/connections">${icon('plug')} Open Connections</a></div><div class="card card-pad" id="s-advanced"><h2>Advanced</h2><div class="stack mt">${pathField('s-claude', 'Claude Code path', st.claudePath, 'Only needed when Claude Code is not on your PATH.', 'file')}</div></div><div class="save-bar"><span class="muted small" id="s-msg"></span><span class="spacer"></span><button class="btn primary" id="s-save">Save settings</button></div></div></div>`;

  const showTab = (id) => {
    settingsTab = id;
    $$('.settings > .stack > .card', view).forEach((c) => (c.hidden = c.id !== id));
    $$('[data-jump]', view).forEach((a) => a.classList.toggle('on', a.dataset.jump === id));
  };

  $$('[data-jump]', view).forEach((a) => (a.onclick = (e) => (e.preventDefault(), showTab(a.dataset.jump))));
  $$('[data-browse]', view).forEach(
    (b) =>
      (b.onclick = () =>
        openBrowser({
          files: b.dataset.kind === 'file',
          title: 'Pick',
          start: $(`#${b.dataset.browse}`).value,
          onPick: (p) => ($(`#${b.dataset.browse}`).value = p)
        }))
  );

  $('#s-save').onclick = async () => {
    try {
      await api('settings', {
        body: {
          root: $('#s-root').value,
          reportsDir: $('#s-reports').value,
          claudePath: $('#s-claude').value,
          autoRefresh: $('#s-auto').checked,
          refreshMinutes: Number($('#s-every').value),
          setupDone: true
        }
      });
      toast('Settings saved');
      await load(true);
      route();
    } catch (e) {
      $('#s-msg').innerHTML = `<span style="color:var(--bad)">${esc(e.message)}</span>`;
    }
  };

  showTab(settingsTab);
}
