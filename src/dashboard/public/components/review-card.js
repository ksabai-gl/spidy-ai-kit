import { $$, esc, icon } from '../utils/index.js';
import { ago } from '../utils/time.js';

// Shared severity levels
export const SEV = ['Critical', 'High', 'Medium', 'Low'];

// Helper functions
export const scoreClass = (s) => (s === null || s === undefined ? '' : s >= 85 ? 'good' : s >= 60 ? 'mid' : 'poor');

export const scoreBadge = (s, big = false) =>
  s === null || s === undefined
    ? `<div class="score ${big ? 'big' : ''}" style="--p:0" title="No score"><span>–</span></div>`
    : `<div class="score ${big ? 'big' : ''} ${scoreClass(s)}" style="--p:${Math.max(0, Math.min(100, s))}" title="Score ${s}/100"><span>${s}</span></div>`;

export function mergeChip(m) {
  if (!m) return '<span class="chip">Scan only</span>';
  const u = String(m).toUpperCase();
  const cls = u.includes('DO NOT') ? 'bad' : u.includes('WAIVER') ? 'warn' : 'ok';
  const text = u.includes('DO NOT')
    ? 'Do not merge'
    : u.includes('WAIVER')
      ? 'Merge with waivers'
      : u.includes('OK') || u === 'MERGE'
        ? 'OK to merge'
        : m;
  return `<span class="chip ${cls}">${esc(text)}</span>`;
}

export const countChips = (c = {}) =>
  `<span class="counts">${SEV.map(
    (s) => `<span class="chip sev-chip sev-${s} ${c[s] ? '' : 'zero'}" title="${s}">${s[0]} ${c[s] || 0}</span>`
  ).join('')}</span>`;

export const emptyState = (ic, title, text, extra = '') =>
  `<div class="empty">${icon(ic)}<h3>${esc(title)}</h3><p>${text}</p>${extra}</div>`;

export const prLabel = (r) => (r.pr ? `PR #${r.pr}` : r.tag);

export function reviewListItem(r) {
  const l = r.latest || {};
  return `<div class="list-item" data-review="${esc(r.repo)}/${esc(r.tag)}">
    ${scoreBadge(l.score)}
    <div class="grow">
      <div class="ellipsis"><b>${esc(prLabel(r))}</b> <span class="muted">· ${esc(r.repo)}</span></div>
      <div class="ellipsis muted small">${esc(r.title)}</div>
    </div>
    <div class="row" style="justify-content:flex-end">${mergeChip(l.merge)}<span class="faint small">${ago(r.updated)}</span></div>
  </div>`;
}

export function bindReviewLinks(root) {
  $$('[data-review]', root).forEach((el) => (el.onclick = () => (location.hash = `#/review/${el.dataset.review}`)));
}
