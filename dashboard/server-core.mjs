/**
 * Spidy AI Kit Dashboard - Core Module
 *
 * Shared business logic and data operations used by both local and cloud modes.
 * Extracted from server.mjs for reusability.
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

// ============================================================================
// Utilities (from server.mjs)
// ============================================================================

export const aiHome = (env = process.env) => env.AI_KIT_HOME || path.join(os.homedir(), '.ai-kit');

const isDir = (p) => {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
};

const readJson = (f) => {
  try {
    return JSON.parse(fs.readFileSync(f, 'utf8'));
  } catch {
    return null;
  }
};

const readLines = (f) => {
  try {
    return fs
      .readFileSync(f, 'utf8')
      .split(/\r?\n/)
      .filter(Boolean)
      .map((l) => {
        try {
          return JSON.parse(l);
        } catch {
          return null;
        }
      })
      .filter(Boolean);
  } catch {
    return [];
  }
};

const NAME_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/;
const MODEL_RE = /^$|^[a-z0-9][a-z0-9.\-[\]]{1,60}$/i;
const samePath = (a, b) =>
  process.platform === 'win32'
    ? path.resolve(a).toLowerCase() === path.resolve(b).toLowerCase()
    : path.resolve(a) === path.resolve(b);

// ============================================================================
// Settings Management
// ============================================================================

export const MODEL_TASKS = ['review', 'tests', 'agents', 'ask'];
export const MODEL_CHOICES = [
  { id: '', label: 'Claude Code default' },
  { id: 'opus', label: 'Opus (deepest, slowest)' },
  { id: 'sonnet', label: 'Sonnet (balanced)' },
  { id: 'haiku', label: 'Haiku (fast, cheap)' }
];
export const RECOMMENDED_MODELS = { review: 'opus', tests: 'sonnet', agents: 'sonnet', ask: 'sonnet' };

export const settingsFile = (env = process.env) => path.join(aiHome(env), 'dashboard.json');

export const DEFAULT_TOOLS =
  [
    'Read',
    'Grep',
    'Glob',
    'Task',
    'Agent',
    'TodoWrite',
    'Bash(node:*)',
    'Bash(git status:*)',
    'Bash(git diff:*)',
    'Bash(git log:*)',
    'Bash(git show:*)',
    'Bash(git fetch:*)',
    'Bash(git rev-parse:*)',
    'Bash(git branch:*)',
    'Bash(git ls-files:*)',
    'Bash(git merge-base:*)',
    'Bash(git remote:*)',
    'Bash(git blame:*)',
    'Bash(gh pr view:*)',
    'Bash(gh pr diff:*)',
    'Bash(gh pr checks:*)',
    'Bash(gh pr list:*)',
    'Bash(gh api:*)',
    'Bash(gh auth status:*)',
    'Bash(gh run view:*)',
    'Bash(gh run list:*)'
  ].join(',');

function hasReports(dir) {
  if (!isDir(dir)) return false;
  if (fs.existsSync(path.join(dir, 'review-history.jsonl'))) return true;
  try {
    return fs
      .readdirSync(dir, { withFileTypes: true })
      .some(
        (r) =>
          r.isDirectory() &&
          fs
            .readdirSync(path.join(dir, r.name), { withFileTypes: true })
            .some((t) => t.isDirectory() && fs.existsSync(path.join(dir, r.name, t.name, 'latest.txt')))
      );
  } catch {
    return false;
  }
}

export function cleanTools(v) {
  const list = String(v || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
  const fixed = list.map((t) =>
    t.replace(
      /^Bash\((git|gh)(?=[a-z])((?:pr|run|auth)(?=[a-z]))?/,
      (m, tool, sub) => `Bash(${tool} ${sub ? `${sub} ` : ''}`
    )
  );
  return fixed.join(',');
}

export function resolveSettings(flags = {}, env = process.env, centralReportsDir = null) {
  const saved = readJson(settingsFile(env)) || {};
  let reports = flags.reports || saved.reportsDir || null;

  if (!reports) {
    let central = centralReportsDir;
    const candidates = [central, path.join(path.dirname(process.cwd()), 'review-reports')]
      .filter(Boolean)
      .map((p) => path.resolve(p));
    reports = candidates.find(hasReports) || candidates.find(isDir) || central;
  }

  if (!reports && saved.root && hasReports(path.join(saved.root, 'review-reports')))
    reports = path.join(saved.root, 'review-reports');

  const guessedRoot = reports && isDir(reports) ? path.dirname(path.resolve(reports)) : path.dirname(process.cwd());
  const root = flags.root || saved.root || guessedRoot;
  const str = (v, d = '') => (typeof v === 'string' ? v : d);
  const models = saved.models && typeof saved.models === 'object' ? saved.models : {};
  const instr = saved.instructions && typeof saved.instructions === 'object' ? saved.instructions : {};

  return {
    root: path.resolve(root),
    reportsDir: reports ? path.resolve(reports) : null,
    claudePath: str(saved.claudePath),
    allowedTools: cleanTools(str(saved.allowedTools)) || DEFAULT_TOOLS,
    models: Object.fromEntries(MODEL_TASKS.map((t) => [t, MODEL_RE.test(str(models[t])) ? str(models[t]) : ''])),
    scriptsFirst: saved.scriptsFirst !== false,
    gapPass: saved.gapPass === true,
    maxTurns: Number.isInteger(saved.maxTurns) && saved.maxTurns >= 0 && saved.maxTurns <= 500 ? saved.maxTurns : 0,
    instructions: Object.fromEntries(['all', 'review', 'tests'].map((k) => [k, str(instr[k]).slice(0, 4000)])),
    defaultRepo: str(saved.defaultRepo),
    githubPreference: /^(auto|saved|gh:[A-Za-z0-9-]{1,39})$/.test(str(saved.githubPreference)) ? saved.githubPreference : 'auto',
    myRules: Array.isArray(saved.myRules)
      ? saved.myRules.filter((n) => typeof n === 'string' && /^[a-z0-9][a-z0-9-]{0,60}$/.test(n)).slice(0, 30)
      : [],
    myRulesInClaude: saved.myRulesInClaude === true,
    allowEdits: saved.allowEdits === true,
    welcome: saved.welcome !== false,
    autoRefresh: saved.autoRefresh !== false,
    refreshMinutes: [1, 2, 5, 10, 15, 30, 60].includes(saved.refreshMinutes) ? saved.refreshMinutes : 5,
    prRepos: Array.isArray(saved.prRepos)
      ? saved.prRepos.filter((n) => typeof n === 'string' && NAME_RE.test(n)).slice(0, 50)
      : [],
    activeFolder: typeof saved.activeFolder === 'string' && path.isAbsolute(saved.activeFolder) ? path.resolve(saved.activeFolder) : '',
    folders: Array.isArray(saved.folders)
      ? saved.folders.filter((f) => typeof f === 'string' && path.isAbsolute(f)).map((f) => path.resolve(f)).slice(0, 20)
      : [],
    hiddenRepos: Array.isArray(saved.hiddenRepos) ? saved.hiddenRepos.filter((f) => typeof f === 'string' && path.isAbsolute(f)).slice(0, 500) : [],
    needsSetup: !flags.root && !saved.root && !saved.setupDone
  };
}

export function saveSettings(patch, env = process.env) {
  const file = settingsFile(env);
  const cur = readJson(file) || {};
  const next = { ...cur, ...patch };
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(next, null, 2)}\n`);
  return next;
}

// ============================================================================
// Repository Operations
// ============================================================================

function repoFacts(name, dir) {
  const key = `${fs.statSync(dir).mtimeMs}#${fs.statSync(path.join(dir, 'package.json')).mtimeMs || 0}#${fs.statSync(path.join(dir, 'AGENTS.md')).mtimeMs || 0}`;
  let kind = 'generic';
  try {
    // Would call detectKind(dir) here - simplified for core module
    kind = 'generic';
  } catch {
    /* unknown layout */
  }
  return { kind, project: false };
}

export function listRepos(root) {
  if (!isDir(root)) return [];
  const out = [];
  for (const e of fs.readdirSync(root, { withFileTypes: true })) {
    if (!e.isDirectory() || !NAME_RE.test(e.name)) continue;
    const dir = path.join(root, e.name);
    if (!fs.existsSync(path.join(dir, '.git'))) continue;
    out.push({ name: e.name, path: dir, ...repoFacts(e.name, dir) });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

function reposIn(dir) {
  if (!isDir(dir)) return [];
  if (fs.existsSync(path.join(dir, '.git'))) {
    const name = path.basename(dir);
    return NAME_RE.test(name) ? [{ name, path: dir, ...repoFacts(name, dir) }] : [];
  }
  return listRepos(dir);
}

const foldersOf = (settings) => [settings.root, ...(settings.folders || []).filter((f) => !samePath(f, settings.root))];

export function allRepos(settings) {
  const hidden = settings.hiddenRepos || [];
  const seen = new Set();
  const out = [];
  const active = settings.activeFolder || '';
  foldersOf(settings).forEach((dir, i) => {
    if (active && foldersOf(settings).some((f) => samePath(f, active)) && !samePath(dir, active)) return;
    for (const r of i === 0 ? listRepos(dir) : reposIn(dir)) {
      if (seen.has(r.name) || hidden.some((h) => samePath(h, r.path))) continue;
      seen.add(r.name);
      out.push(r);
    }
  });
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

// ============================================================================
// Reviews & History
// ============================================================================

function countSeverities(findings) {
  const counts = { Critical: 0, High: 0, Medium: 0, Low: 0 };
  for (const f of Array.isArray(findings) ? findings : []) if (counts[f?.severity] !== undefined) counts[f.severity]++;
  return counts;
}

function mainFindingsFile(files) {
  const f = files.filter((n) => n.endsWith('findings.json'));
  return (
    f.find((n) => /-final-findings\.json$/.test(n)) ||
    f.find((n) => /-rereview-findings\.json$/.test(n)) ||
    f[0] ||
    null
  );
}

function fileKind(name) {
  if (name.endsWith('.pdf')) return 'pdf';
  if (name.endsWith('.html')) return 'html';
  if (name.endsWith('-pr-summary.md') || name.endsWith('.md')) return 'summary';
  if (name.endsWith('findings.json')) return 'findings';
  if (name.endsWith('scan.json')) return 'scan';
  return 'other';
}

function readRunSummary(runDir, files, main, stat) {
  const doc = main ? readJson(path.join(runDir, main)) : null;
  const s = {
    run: path.basename(runDir),
    updated: stat.mtime.toISOString(),
    files: files.map((n) => ({ name: n, kind: fileKind(n) })),
    hasFindings: !!doc
  };
  if (doc) {
    const score = typeof doc.score === 'object' && doc.score ? doc.score : { total: doc.score };
    Object.assign(s, {
      title: doc.title || null,
      prUrl: doc.prUrl || null,
      head: doc.headCommit || doc.head || null,
      merge: doc.mergeRecommendation || null,
      verdict: doc.verdict || null,
      score: Number.isFinite(score.total) ? score.total : null,
      target: Number.isFinite(score.target) ? score.target : null,
      counts: countSeverities(doc.findings),
      total: Array.isArray(doc.findings) ? doc.findings.length : 0,
      rereview: /rereview/.test(main)
    });
    const c = s.counts || {};
    s.missing = ['summary', 'mergeRecommendation', 'score', 'prUrl', 'title'].filter(
      (k) => doc[k] === undefined || doc[k] === null || doc[k] === ''
    );
    if (!s.merge && s.total >= 0) {
      s.merge = c.Critical ? 'DO NOT MERGE' : c.High ? 'MERGE WITH WAIVERS' : 'OK TO MERGE';
      s.derived = true;
    }
    if (s.score === null) {
      s.score = Math.max(
        0,
        100 - 40 * (c.Critical || 0) - 10 * (c.High || 0) - Math.min(10, 3 * (c.Medium || 0)) - Math.min(5, c.Low || 0)
      );
      s.derived = true;
    }
  }
  return s;
}

const runNo = (n) => Number(String(n).replace(/^run-/, '')) || 0;

export function listReviews(reportsDir) {
  if (!reportsDir || !isDir(reportsDir)) return [];
  const out = [];
  for (const r of fs.readdirSync(reportsDir, { withFileTypes: true })) {
    if (!r.isDirectory() || !NAME_RE.test(r.name) || r.name === 'evals') continue;
    const repoDir = path.join(reportsDir, r.name);
    for (const t of fs.readdirSync(repoDir, { withFileTypes: true })) {
      if (!t.isDirectory() || !NAME_RE.test(t.name)) continue;
      const tagDir = path.join(repoDir, t.name);
      const runs = fs
        .readdirSync(tagDir, { withFileTypes: true })
        .filter((d) => d.isDirectory() && /^run-\d+$/.test(d.name))
        .map((d) => {
          const files = fs.readdirSync(path.join(tagDir, d.name));
          const main = mainFindingsFile(files);
          const stat = fs.statSync(main ? path.join(tagDir, d.name, main) : path.join(tagDir, d.name));
          return readRunSummary(path.join(tagDir, d.name), files, main, stat);
        })
        .sort((a, b) => runNo(a.run) - runNo(b.run));
      if (!runs.length) continue;
      const reviewed = runs.filter((x) => x.hasFindings);
      const latest = reviewed[reviewed.length - 1] || runs[runs.length - 1];
      const pr = /^pr-(\d+)$/.exec(t.name);
      out.push({
        repo: r.name,
        tag: t.name,
        pr: pr ? Number(pr[1]) : null,
        title: latest.title || reviewed.map((x) => x.title).filter(Boolean).pop() || t.name,
        prUrl: reviewed.map((x) => x.prUrl).filter(Boolean).pop() || null,
        latest,
        runs: runs.map(({ files, ...rest }) => rest),
        updated: runs.map((x) => x.updated).sort().pop()
      });
    }
  }
  return out.sort((a, b) => String(b.updated).localeCompare(String(a.updated)));
}

export function history(reportsDir) {
  if (!reportsDir) return [];
  return readLines(path.join(reportsDir, 'review-history.jsonl')).sort((a, b) =>
    String(a.at).localeCompare(String(b.at))
  );
}

export function ruleIdeas(reportsDir) {
  if (!reportsDir) return [];
  return readLines(path.join(reportsDir, 'rule-candidates.jsonl'));
}

// ============================================================================
// Usage Tracking
// ============================================================================

export const usageFile = (env = process.env) => path.join(aiHome(env), 'dashboard-usage.jsonl');

export function turnTokens(ev) {
  const u = ev.usage || {};
  const main = {
    input: u.input_tokens || 0,
    output: u.output_tokens || 0,
    cacheRead: u.cache_read_input_tokens || 0,
    cacheWrite: u.cache_creation_input_tokens || 0
  };
  const mu = ev.modelUsage && typeof ev.modelUsage === 'object' ? Object.entries(ev.modelUsage) : [];
  if (!mu.length) return { ...main, models: [] };
  const all = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
  for (const [, m] of mu) {
    all.input += m.inputTokens || 0;
    all.output += m.outputTokens || 0;
    all.cacheRead += m.cacheReadInputTokens || 0;
    all.cacheWrite += m.cacheCreationInputTokens || 0;
  }
  const t = Object.fromEntries(Object.keys(main).map((k) => [k, Math.max(main[k], all[k])]));
  return { ...t, models: mu.map(([name]) => name) };
}

export function recordUsage(job, ev, env = process.env) {
  const tk = turnTokens(ev);
  const row = {
    at: new Date().toISOString(),
    label: job.label,
    action: job.action,
    kind: job.kind,
    model: job.model || tk.models.join(', ') || ev.model || '',
    repo: job.repo,
    ai: true,
    input: tk.input,
    output: tk.output,
    cacheRead: tk.cacheRead,
    cacheWrite: tk.cacheWrite,
    cost: Number.isFinite(ev.total_cost_usd) ? ev.total_cost_usd : null,
    ms: ev.duration_ms || null,
    turns: ev.num_turns || null,
    ok: !ev.is_error
  };
  job.usage = job.usage || { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, cost: 0 };
  for (const k of ['input', 'output', 'cacheRead', 'cacheWrite']) job.usage[k] += row[k];
  job.usage.cost += row.cost || 0;
  try {
    fs.mkdirSync(path.dirname(usageFile(env)), { recursive: true });
    fs.appendFileSync(usageFile(env), `${JSON.stringify(row)}\n`);
  } catch {
    /* measuring never breaks a run */
  }
  return row;
}

export function usageSummary(days = 30, env = process.env) {
  const since = Date.now() - Math.max(1, Math.min(365, Number(days) || 30)) * 86_400_000;
  const rows = readLines(usageFile(env)).filter((r) => Date.parse(r.at) >= since && r.ai !== false);
  const by = new Map();
  for (const r of rows) {
    const k = r.label || r.action;
    const o = by.get(k) || {
      command: k,
      runs: 0,
      input: 0,
      output: 0,
      cacheRead: 0,
      cacheWrite: 0,
      cost: 0,
      models: new Set()
    };
    o.runs++;
    for (const f of ['input', 'output', 'cacheRead', 'cacheWrite']) o[f] += r[f] || 0;
    o.cost += r.cost || 0;
    if (r.model) o.models.add(r.model);
    by.set(k, o);
  }
  const list = [...by.values()]
    .map((o) => ({
      ...o,
      models: [...o.models],
      processed: o.input + o.output + o.cacheRead + o.cacheWrite,
      perRun: Math.round((o.input + o.output + o.cacheRead + o.cacheWrite) / o.runs)
    }))
    .sort((a, b) => b.processed - a.processed);
  const total = list.reduce(
    (t, o) => ({
      runs: t.runs + o.runs,
      processed: t.processed + o.processed,
      cost: t.cost + o.cost,
      fresh: t.fresh + o.input + o.output
    }),
    { runs: 0, processed: 0, cost: 0, fresh: 0 }
  );
  return { days: Number(days) || 30, rows: list, total, recent: rows.slice(-15).reverse() };
}
