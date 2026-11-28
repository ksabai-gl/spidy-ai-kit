/**
 * PR description built from what is already on disk — the plan, the changed files, and the last script
 * runs (gate, review, tests, impact). Missing parts say "not run"; nothing is estimated. Used by
 * run-create-pr.mjs (/commit pr, /ship). docs/reports is not committed, so the useful parts are inlined.
 */
import fs from 'node:fs';
import path from 'node:path';
import { gitOut } from './git-host.mjs';
import { maskSecrets } from './run-qa-triage.mjs';

const TEST = /(^|\/)(tests?|__tests__|e2e|specs?|ui-tests|playwright|cypress)\/|\.(spec|test)\.[cm]?[jt]sx?$|_test\.(go|py)$|(^|\/)test_[^/]*\.py$|Tests?\.(java|cs)$/i;

function readJson(root, rel) {
  try { return JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8')); } catch { return null; }
}

export function ticketFrom(branch) {
  return (String(branch || '').match(/[A-Z][A-Z0-9]+-\d+/) || [])[0] || null;
}

/** Numbered steps and OUT-of-scope rows from a plan file. */
export function planSummary(text) {
  const lines = String(text || '').split(/\r?\n/);
  const steps = lines.filter((l) => /^\s*\d+\.\s+\S/.test(l)).map((l) => l.trim()).slice(0, 8);
  const out = lines.filter((l) => /^\|/.test(l) && /\|\s*OUT\s*\|/i.test(l)).map((l) => l.split('|').map((c) => c.trim()).filter(Boolean).filter((c) => !/^OUT$/i.test(c)).join(' — ')).slice(0, 5);
  return { steps, out };
}

export function checksSummary(root) {
  const rows = [];
  const gate = readJson(root, '.cursor/last-run/quality-gate.json');
  if (gate) {
    const failed = (gate.rows || []).filter((r) => r.result === 'fail').map((r) => r.check || r.name).filter(Boolean);
    rows.push(['Quality gate', gate.code === 1 || failed.length ? `fail${failed.length ? ` (${failed.join(', ')})` : ''}` : 'pass']);
  } else rows.push(['Quality gate', 'not run']);
  const scan = readJson(root, '.cursor/last-run/code-review-scan.json');
  if (scan?.score) rows.push(['Code review', `${scan.score.total} / 100 (target ${scan.score.target}) · ${scan.merge?.mergeRecommendation || '—'}`]);
  else rows.push(['Code review', 'not run']);
  const tests = readJson(root, '.cursor/last-run/tests.json');
  if (tests) rows.push(['Tests', `${tests.code === 0 ? 'pass' : 'fail'} · ${tests.files?.length || 0} file(s)`]);
  const affected = readJson(root, '.cursor/last-run/affected.json');
  if (affected?.ran) rows.push(['Affected existing tests', `${affected.code === 0 ? 'pass' : 'fail'} · ${affected.selected?.length || 0} selected`]);
  const impact = readJson(root, '.cursor/last-run/qa-impact.json');
  const shared = (impact?.rows || []).filter((r) => r.specs?.length && !/\.(spec|test)\./.test(r.file));
  if (shared.length) {
    const order = { High: 0, Medium: 1, Low: 2 };
    const risk = shared.reduce((a, r) => (order[r.risk] < order[a] ? r.risk : a), 'Low');
    rows.push(['Test impact', `${risk} · ${new Set(shared.flatMap((r) => r.specs)).size} spec(s) use the changed files`]);
  }
  return rows;
}

export function buildPrBody({ root = process.cwd(), base = 'master', branch = gitOut(['branch', '--show-current']), jiraHost = process.env.JIRA_HOST || '' } = {}) {
  const ticket = ticketFrom(branch);
  const lines = [];
  if (ticket) lines.push(`**Ticket:** ${jiraHost ? `[${ticket}](${jiraHost.replace(/\/$/, '')}/browse/${ticket})` : ticket}`, '');
  const planFile = ticket ? path.join(root, 'docs', 'reports', `${ticket}-plan.md`) : null;
  const plan = planFile && fs.existsSync(planFile) ? planSummary(fs.readFileSync(planFile, 'utf8')) : null;
  if (plan && plan.steps.length) lines.push('## What changed', '', ...plan.steps, '');
  if (plan && plan.out.length) lines.push('**Out of scope:** ' + plan.out.join('; '), '');
  const mb = gitOut(['merge-base', 'HEAD', base]);
  const files = (mb ? gitOut(['diff', '--name-only', `${mb}...HEAD`]) : '').split(/\r?\n/).filter(Boolean);
  if (files.length) {
    const tests = files.filter((f) => TEST.test(f));
    const code = files.filter((f) => !TEST.test(f));
    lines.push(`## Files (${files.length})`, '');
    if (code.length) lines.push(`Code: ${code.slice(0, 15).map((f) => `\`${f}\``).join(', ')}${code.length > 15 ? ` and ${code.length - 15} more` : ''}`);
    if (tests.length) lines.push(`Tests: ${tests.slice(0, 10).map((f) => `\`${f}\``).join(', ')}${tests.length > 10 ? ` and ${tests.length - 10} more` : ''}`);
    lines.push('');
  }
  lines.push('## Checks (local script runs)', '', '| Check | Result |', '|---|---|', ...checksSummary(root).map(([k, v]) => `| ${k} | ${v} |`), '');
  lines.push('_Opened by the AI kit. Results come from local scripts, not CI. A person reviews and merges._');
  return maskSecrets(lines.join('\n'));
}
