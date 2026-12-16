import { $, $$, esc, icon } from '../utils/index.js';
import { scoreBadge, mergeChip, emptyState, bindReviewLinks, countChips, prLabel } from '../components/review-card.js';
import { ago, dateStr } from '../utils/time.js';

const filters = { q: '', repo: '', merge: '' };
let globals = {};
export function setRouteGlobals(g) {
  globals = g;
}

export async function reviews(view) {
  const { S, setTitle, openTask } = globals;
  const d = S.data;
  setTitle('Reviews', `Every PR the kit has reviewed · from <code>${esc(d.settings.reportsDir || 'no folder')}</code>`);
  const repos = [...new Set(d.reviews.map((r) => r.repo))];

  view.innerHTML = `<div class="row mb"><div class="search">${icon('search')}<input type="text" id="q" placeholder="Search PR, title or repo" value="${esc(filters.q)}"></div><select id="repo"><option value="">All repos</option>${repos.map((r) => `<option ${filters.repo === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select><select id="merge"><option value="">Any result</option><option value="ok" ${filters.merge === 'ok' ? 'selected' : ''}>OK to merge</option><option value="waiver" ${filters.merge === 'waiver' ? 'selected' : ''}>Merge with waivers</option><option value="no" ${filters.merge === 'no' ? 'selected' : ''}>Do not merge</option><option value="scan" ${filters.merge === 'scan' ? 'selected' : ''}>Scan only</option></select><span class="spacer"></span><button class="btn primary" data-task="ai-review">${icon('spark')} Review a PR</button></div><div class="card" id="list"></div>`;

  const draw = () => {
    const q = filters.q.toLowerCase();
    const rows = d.reviews.filter((r) => {
      const m = String(r.latest?.merge || '').toUpperCase();
      if (filters.repo && r.repo !== filters.repo) return false;
      if (filters.merge === 'ok' && !(m && !m.includes('WAIVER') && !m.includes('DO NOT'))) return false;
      if (filters.merge === 'waiver' && !m.includes('WAIVER')) return false;
      if (filters.merge === 'no' && !m.includes('DO NOT')) return false;
      if (filters.merge === 'scan' && m) return false;
      return !q || `${prLabel(r)} ${r.title} ${r.repo}`.toLowerCase().includes(q);
    });
    $('#list').innerHTML = rows.length
      ? `<table><thead><tr><th style="width:60px">Score</th><th>PR</th><th>Result</th><th>Findings</th><th class="num">Runs</th><th class="num">Updated</th></tr></thead><tbody>${rows.map((r) => `<tr class="click" data-review="${esc(r.repo)}/${esc(r.tag)}"><td>${scoreBadge(r.latest?.score)}</td><td><div><b>${esc(prLabel(r))}</b> <span class="muted">· ${esc(r.repo)}</span></div><div class="muted small ellipsis" style="max-width:420px">${esc(r.title)}</div></td><td>${mergeChip(r.latest?.merge)}</td><td>${r.latest?.hasFindings ? countChips(r.latest.counts) : '<span class="faint small">–</span>'}</td><td class="num">${r.runs.length}</td><td class="num muted small" title="${esc(dateStr(r.updated))}">${ago(r.updated)}</td></tr>`).join('')}</tbody></table>`
      : d.reviews.length
        ? emptyState('search', 'Nothing matches', 'Try another search or clear the filters.')
        : emptyState(
            'inbox',
            'No reviews yet',
            'Start one with <b>Review a PR</b>. Reports from <code>/pr-code-review</code> in Claude Code show up here too.'
          );
    bindReviewLinks($('#list'));
  };

  $('#q').oninput = (e) => ((filters.q = e.target.value), draw());
  $('#repo').onchange = (e) => ((filters.repo = e.target.value), draw());
  $('#merge').onchange = (e) => ((filters.merge = e.target.value), draw());
  $$('[data-task]', view).forEach((b) => (b.onclick = () => openTask(b.dataset.task)));
  draw();
}
