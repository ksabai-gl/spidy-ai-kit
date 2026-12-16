import { $$, esc, icon, api, toast, load } from '../utils/index.js';
import { scoreBadge, emptyState } from '../components/review-card.js';

let globals = {};
let projectPick = null;
export function setRouteGlobals(g) {
  globals = g;
}

export async function projects(view) {
  const { S, setTitle, openProjectForm, queueRow, bindQueueRows, latestReviews } = globals;

  setTitle('Projects', 'Each project with its repos, its rules and its own checklist');
  const [pr, q] = await Promise.all([api('projects'), api('queue')]);
  S.queue = q;

  const list = pr.profiles || [];
  const cur = list.find((p) => p.slug === (projectPick || pr.activeSlug)) || list[0];
  if (!cur)
    return (view.innerHTML = `<div class="card">${emptyState('folder', 'No projects', 'Add one in Settings → Project.')}</div>`);

  const repos = S.data.repos.filter(
    (r) =>
      (cur.repoMatch?.prefixes || []).some((x) => r.name.startsWith(x)) || (cur.repoMatch?.names || []).includes(r.name)
  );
  const tasks = q.items.filter((i) => (i.project || pr.activeSlug) === cur.slug);

  view.innerHTML = `<div class="grid" style="grid-template-columns:260px 1fr;align-items:start;gap:16px"><div class="card"><div class="card-head"><h2>Projects</h2><button class="btn sm" id="pj-add">${icon('plus')}</button></div>${list.map((p) => `<button class="list-item proj-item ${p.slug === cur.slug ? 'on' : ''}" data-pj="${esc(p.slug)}"><div class="grow" style="text-align:left"><b>${esc(p.name)}</b></div></button>`).join('')}</div><div class="stack" style="gap:16px"><div class="card card-pad"><div class="row"><h2 style="margin:0">${esc(cur.name)}</h2>${cur.slug === pr.activeSlug ? '<span class="chip ok">active</span>' : '<button class="btn sm primary" id="pj-use">Make it active</button>'}</div></div><div class="grid g2"><div class="card"><div class="card-head"><h2>Repos</h2><span class="muted small">${repos.length} in your folder</span></div>${repos.map((r) => `<a href="#" class="list-item" data-go="prs:open" data-repo="${esc(r.name)}">${scoreBadge(null)}<div class="grow"><b>${esc(r.name)}</b></div></a>`).join('') || '<div class="card-pad muted small">No repos of this project.</div>'}</div><div class="card"><div class="card-head"><h2>Project checklist</h2><button class="btn sm primary" id="pj-task">${icon('plus')} Add</button></div>${tasks.length ? tasks.map(queueRow).join('') : '<div class="card-pad muted small">Tasks for this project.</div>'}</div></div></div></div>`;

  const again = () => projects(view);
  $$('[data-pj]', view).forEach((b) => (b.onclick = () => ((projectPick = b.dataset.pj), again())));
  if ($('#pj-use', view))
    $('#pj-use', view).onclick = async () => {
      await api('projects/activate', { body: { slug: cur.slug, confirmed: true } });
      toast(`Project: ${cur.name}`);
      await load(true);
      again();
    };
  $('#pj-add', view).onclick = () => openProjectForm(null);
  $('#pj-task', view).onclick = () => editQueueItem(null, again, 'checklist', cur.slug);
  bindQueueRows(view, again);
}
