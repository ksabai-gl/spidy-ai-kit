import { $, $$, esc, icon, api, ago, toast } from '../utils/index.js';
import { scoreBadge, emptyState, reviewListItem, bindReviewLinks } from '../components/review-card.js';
import { plural } from '../utils/format.js';

// Helper: get reviews with findings
function latestReviews(d) {
  return d.reviews.filter((r) => r.latest?.hasFindings);
}

// Quick task button
function quickTask(id, title, text) {
  return `<button class="task" data-task="${id}"><b>${esc(title)}</b><small>${esc(text)}</small></button>`;
}

// Home state
let homeRepo = (() => {
  try {
    return localStorage.getItem('aikit.homeRepo') || '';
  } catch {
    return '';
  }
})();

// Global references - injected from app.js via globals object
let globals = {};

export function setRouteGlobals(g) {
  globals = g;
}

export async function home(view) {
  const { S, setTitle, route, load, openTask, donut, passBar, STATUS_COLOR, queueRow, bindQueueRows } = globals;
  const d = S.data;

  const mine = d.repos.filter((r) => r.project);
  const repoChoices = (mine.length ? mine : d.repos).map((r) => r.name);
  if (homeRepo === null)
    homeRepo = d.settings.defaultRepo && repoChoices.includes(d.settings.defaultRepo) ? d.settings.defaultRepo : '';
  if (homeRepo && !repoChoices.includes(homeRepo)) homeRepo = '';
  const inRepo = (name) => !homeRepo || name === homeRepo;

  const hour = new Date().getHours();
  setTitle(
    `Good ${hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'}`,
    'Pick a project; everything below follows it. Click any number to open the details'
  );

  const reviewed = latestReviews(d).filter((r) => inRepo(r.repo));
  const allReviews = d.reviews.filter((r) => inRepo(r.repo));
  const scores = reviewed.map((r) => r.latest.score).filter((x) => Number.isFinite(x));
  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
  const openCH = reviewed.reduce((n, r) => n + (r.latest.counts?.Critical || 0) + (r.latest.counts?.High || 0), 0);
  const attention = reviewed
    .filter(
      (r) => (r.latest.counts?.Critical || 0) + (r.latest.counts?.High || 0) > 0 || /DO NOT/i.test(r.latest.merge || '')
    )
    .slice(0, 5);
  const projects = await api('projects').catch(() => null);

  const notices = [];
  if (!d.reportsFound)
    notices.push(
      `<div class="notice warn">${icon('warn')}<div><b>No review reports folder found.</b> Set it in <a href="#/settings" data-st="s-folders">Settings → Folders</a>.</div></div>`
    );
  if (!d.repos.length)
    notices.push(
      `<div class="notice warn">${icon('warn')}<div><b>No repos found in ${esc(d.settings.root)}.</b> Point the dashboard at the folder that holds your repos in <a href="#/settings" data-st="s-folders">Settings</a>.</div></div>`
    );
  if (!d.claude)
    notices.push(
      `<div class="notice">${icon('info')}<div>Claude Code was not found, so the AI buttons are off. Script buttons still work.</div></div>`
    );

  const tile = (go, label, value, hint, id = '') =>
    `<a class="card stat link" data-go="${go}" ${homeRepo && /^(prs|reviews)/.test(go) ? `data-repo="${esc(homeRepo)}"` : ''} ${id ? `id="${id}"` : ''} href="#"><div class="label">${label}</div><div class="value">${value}</div><div class="hint">${hint}</div></a>`;

  view.innerHTML = `
    <div class="card card-pad mb home-bar"><div class="row" style="gap:14px;flex-wrap:wrap">
      <span class="proj-label">${icon('folder')} Project</span>
      <select id="h-proj" class="proj-pick">${(projects?.profiles || [{ slug: '', name: d.project.name }]).map((p) => `<option value="${esc(p.slug)}" ${p.slug === projects?.activeSlug ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>
      <span class="proj-label">${icon('pr')} Repo</span>
      <select id="h-repo" class="proj-pick" title="Show the numbers below for one repo">${repoChoices.length ? `<option value="">All repos (${repoChoices.length})</option>${repoChoices.map((n) => `<option ${n === homeRepo ? 'selected' : ''}>${esc(n)}</option>`).join('')}` : '<option value="">no repos of this project in the folder</option>'}</select>
      <span class="spacer"></span><a class="btn sm" href="#/projects">${icon('settings')} Projects</a>
    </div></div>
    ${notices.length ? `<div class="stack mb">${notices.join('')}</div>` : ''}
    <div class="grid g6" id="h-stats">
      ${tile('prs:open', 'Open PRs', '…', 'loading from GitHub', 'h-open')}${tile('prs:closed', 'Merged', '…', 'in the last 30 days', 'h-merged')}${tile('prs:open', 'Waiting for review', '…', 'open, no approval yet', 'h-wait')}
      ${tile('reviews', 'Reviewed by the kit', reviewed.length, `${plural(allReviews.length, 'PR')} with reports`)}${tile('trends:scores', 'Average score', avg ?? '–', 'latest run of each PR · target 85')}${tile('reviews:no', 'Open Critical + High', openCH, openCH ? 'in the latest runs' : 'nothing serious open')}
    </div>
    <div class="grid g2 mt">
      <div class="card"><div class="card-head"><h2>Needs attention</h2><div class="right"><a href="#" data-go="reviews" class="small">All reviews</a></div></div>${attention.length ? attention.map(reviewListItem).join('') : emptyState('check', 'All clear', 'No PR has an open Critical or High finding in its latest review.')}</div>
      <div class="card"><div class="card-head"><h2>Recently reviewed</h2><div class="right"><a href="#" data-go="reviews" class="small">All reviews</a></div></div>${allReviews.length ? allReviews.slice(0, 5).map(reviewListItem).join('') : emptyState('inbox', 'No reviews yet', 'Review a PR from <b>Pull requests → Actions</b>.')}</div>
    </div>
    <div class="card mt"><div class="card-head"><h2>Quick start</h2></div><div class="card-pad"><div class="tasks">
      ${quickTask('ai-review', 'Review a PR with AI', 'Kit checklist + AI open review; report and PDF')}
      ${quickTask('ai-rereview', 'Re-review after fixes', 'Check what changed since the last review')}
      ${quickTask('qa-triage', 'Triage the last test run', 'Group and rank the failed tests (no AI)')}
      <a class="task" href="#/points"><b>Feedback points</b><small>Reviewer comments on open PRs, by priority</small></a>
      <a class="task" href="#/progress"><b>Module progress</b><small>Test cases, pass / fail, status, files</small></a>
    </div></div></div>
    <div class="grid g2 mt">
      <div class="card"><div class="card-head"><h2>${homeRepo ? `Pull requests · ${esc(homeRepo)}` : 'Pull requests by repo'}</h2><div class="right"><a href="#" data-go="prs:all" class="small">All pull requests</a></div></div><div id="h-repos"><div class="card-pad"><div class="skeleton"></div></div></div></div>
      <div class="card"><div class="card-head"><h2>Who opens PRs${homeRepo ? ` · ${esc(homeRepo)}` : ''}</h2><div class="right"><a href="#" data-go="trends:people" data-repo="${esc(homeRepo)}" class="small">People</a></div></div><div id="h-people"><div class="card-pad"><div class="skeleton"></div></div></div></div>
    </div>
    <div class="grid g2 mt">
      <div class="card"><div class="card-head"><h2>Module progress</h2><div class="right"><a href="#/progress" class="small">Open progress</a></div></div><div id="h-prog"><div class="card-pad"><div class="skeleton"></div></div></div></div>
      <div class="card"><div class="card-head"><h2>My queue</h2><div class="right"><a href="#/queue" class="small">Open my queue</a></div></div><div id="h-queue"><div class="card-pad"><div class="skeleton"></div></div></div></div>
    </div>`;

  bindReviewLinks(view);
  $$('[data-task]', view).forEach((b) => (b.onclick = () => openTask(b.dataset.task)));

  $('#h-repo', view).onchange = (e) => {
    homeRepo = e.target.value;
    try {
      localStorage.setItem('aikit.homeRepo', homeRepo);
    } catch {}
    home(view);
  };

  $('#h-proj', view).onchange = async (e) => {
    try {
      await api('projects/activate', { body: { slug: e.target.value, confirmed: true } });
      toast(`Project: ${e.target.selectedOptions[0].textContent}`);
      await load(true);
      route();
    } catch (_err) {
      // Handle error silently
    }
  };

  const setTile = (id, v, hint) => {
    const el = $(`#${id}`);
    if (!el) return;
    el.querySelector('.value').textContent = v;
    el.querySelector('.hint').textContent = hint;
  };

  api('prs?state=all')
    .then((x) => {
      if (!$('#h-repos')) return;
      if (x.error) {
        $('#h-repos').innerHTML =
          `<div class="card-pad muted small">${esc(x.error)} <a href="#/connections">Connections</a></div>`;
        for (const id of ['h-open', 'h-merged', 'h-wait']) setTile(id, '–', 'GitHub not connected');
        return;
      }
      const items = x.items.filter((p) => !p.bot && inRepo(p.repo));
      const month = Date.now() - 30 * 864e5;
      const open = items.filter((p) => p.state === 'open');
      const merged = items.filter((p) => p.merged && Date.parse(p.merged) >= month);
      setTile(
        'h-open',
        open.length,
        `${open.filter((p) => p.draft).length} draft · ${homeRepo || plural(x.repos.length, 'repo')}`
      );
      setTile('h-merged', merged.length, 'last 30 days (newest 50 PRs a repo)');
      setTile(
        'h-wait',
        open.filter((p) => !p.draft && (p.reviewers.length || !p.review)).length,
        `${open.filter((p) => p.reviewers.length).length} with a reviewer asked`
      );
      const repos = [...new Set(items.map((p) => p.repo))];
      $('#h-repos').innerHTML = repos.length
        ? repos
            .map((r) => {
              const mineR = items.filter((p) => p.repo === r);
              const rv = mineR.filter((p) => p.review);
              const sc = rv.map((p) => p.review.score).filter((n) => Number.isFinite(n));
              const a = sc.length ? Math.round(sc.reduce((s2, n) => s2 + n, 0) / sc.length) : null;
              const o = mineR.filter((p) => p.state === 'open').length;
              const m = mineR.filter((p) => p.merged && Date.parse(p.merged) >= month).length;
              return `<a href="#" class="list-item" data-go="prs:open" data-repo="${esc(r)}">${scoreBadge(a)}<div class="grow"><b>${esc(r)}</b><div class="muted small">${o} open · ${m} merged in 30 days · ${rv.length} reviewed by the kit</div></div>${a === null ? '<span class="chip">no score</span>' : a < 85 ? '<span class="chip warn">below 85</span>' : '<span class="chip ok">on target</span>'}${icon('chev', 'style="width:14px;color:var(--faint)"')}</a>`;
            })
            .join('')
        : '<div class="card-pad muted small">No pull requests found.</div>';
    })
    .catch(
      (e) => $('#h-repos') && ($('#h-repos').innerHTML = `<div class="card-pad muted small">${esc(e.message)}</div>`)
    );

  api(`people?days=30${homeRepo ? `&repo=${encodeURIComponent(homeRepo)}` : ''}`)
    .then((pp) => {
      if (!$('#h-people')) return;
      if (pp.error) return ($('#h-people').innerHTML = `<div class="card-pad muted small">${esc(pp.error)}</div>`);
      const top = pp.authors.slice(0, 6);
      const max = Math.max(1, ...top.map((a) => a.opened));
      $('#h-people').innerHTML = top.length
        ? `${top.map((a) => `<a href="#" class="list-item" data-go="trends:people" data-repo="${esc(homeRepo)}"><span class="avatar">${esc(a.who.slice(0, 1).toUpperCase())}</span><div class="grow"><div class="row" style="gap:8px"><b>${esc(a.who)}</b><span class="faint small">${a.week ? `${a.week} this week` : ''}</span></div><div class="pbar" style="margin-top:4px"><i style="width:${(a.opened / max) * 100}%;background:var(--brand)"></i></div></div><span class="small muted" style="white-space:nowrap">${a.opened} opened · ${a.merged} merged</span></a>`).join('')}<div class="card-pad faint small" style="padding-top:8px">Last 30 days · ${plural(pp.reviewers.length, 'reviewer')} active</div>`
        : '<div class="card-pad muted small">No PRs in the last 30 days.</div>';
    })
    .catch(
      () => $('#h-people') && ($('#h-people').innerHTML = '<div class="card-pad muted small">Cannot load people.</div>')
    );

  api('progress')
    .then((p) => {
      if (!$('#h-prog')) return;
      const s = p.summary;
      $('#h-prog').innerHTML = s.modules
        ? `<div class="card-pad"><div class="row" style="gap:20px;align-items:flex-start">${donut(
            p.statuses.map((st) => ({
              label: st,
              value: s.byStatus[st] || 0,
              color: STATUS_COLOR[st],
              go: `progress:${st}`
            })),
            110
          )}<div class="stack" style="flex:1;gap:6px;min-width:200px"><div class="row small"><b>${s.passed}</b>&nbsp;passed · <b style="color:var(--bad)">${s.failed}</b>&nbsp;failed · ${s.total} test cases</div>${passBar(s)}<div class="muted small">Pass rate ${s.passRate ?? '–'}${s.passRate === null ? '' : '%'} · ${s.done}/${s.modules} done or merged${s.overdue ? ` · <b style="color:var(--bad)">${s.overdue} overdue</b>` : ''}</div><div class="faint small">${p.syncedAt ? `Synced ${ago(p.syncedAt)} from ${esc(p.syncedFrom || '')}` : p.updatedAt ? `Updated ${ago(p.updatedAt)}` : ''}</div></div></div></div>`
        : `<div class="card-pad">${emptyState('chart', 'No modules yet', "Import your test plan sheet, add modules by hand, or read them from a repo's test folders.", '<a class="btn primary sm" href="#/progress">Set up progress</a>')}</div>`;
    })
    .catch(() => {});

  api('queue')
    .then((q) => {
      if (!$('#h-queue')) return;
      S.queue = q;
      const open = q.items
        .filter((i) => !i.done)
        .sort((a, b) => String(a.due || '9').localeCompare(String(b.due || '9')))
        .slice(0, 6);
      $('#h-queue').innerHTML = open.length
        ? open.map(queueRow).join('')
        : `<div class="card-pad">${emptyState('queue', 'Nothing queued', 'Add a task, a checklist, a reminder or a scheduled workflow.', '<a class="btn sm" href="#/queue">Add one</a>')}</div>`;
      bindQueueRows($('#h-queue'), () => route());
    })
    .catch(() => {});
}
