#!/usr/bin/env node
/**
 * /qa report — QA report from the last script runs. No model.
 *
 *   node .cursor/scripts/run-qa-report.mjs                 short chat table
 *   node .cursor/scripts/run-qa-report.mjs --pdf           write docs/reports/<TICKET>-qa-report.md + PDF
 *   node .cursor/scripts/run-qa-report.mjs --ticket ATS-1  ticket key (default: from the branch name)
 *
 * Reads only what scripts wrote: .cursor/last-run/{tests,affected,cd,code-review-scan}.json and
 * docs/reports/<TICKET>-test-scope.md. A missing run stays "not run" — nothing is estimated.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

export function parseArgs(argv) {
  const opts = { pdf: false, ticket: null, help: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--pdf') opts.pdf = true;
    else if (a === '--ticket') opts.ticket = argv[++i] || null;
    else if (a === '--help' || a === '-h') opts.help = true;
  }
  return opts;
}

export function ticketFromBranch(branch) {
  const m = String(branch || '').match(/[A-Z][A-Z0-9]+-\d+/);
  return m ? m[0] : null;
}

function branchName() {
  const r = spawnSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: process.cwd(), encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : '';
}

function readJson(rel) {
  const file = path.join(process.cwd(), rel);
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

export function buildRows(last) {
  const rows = [];
  const tests = last.tests;
  rows.push(['New / changed tests', tests ? (tests.code === 0 ? 'pass' : 'fail') : 'not run', tests ? `\`${tests.command}\` · ${tests.files?.length || 0} files · ${tests.ms}ms` : '—']);
  const reg = last.regression;
  rows.push(['Affected existing tests', reg?.ran ? (reg.code === 0 ? 'pass' : 'fail') : 'not run', reg ? `${reg.selected?.length || 0} tests selected${reg.uncovered?.length ? ` · ${reg.uncovered.length} changed files with no test` : ''}` : '—']);
  const cd = last.cd;
  if (cd?.ran) {
    for (const r of cd.results || []) rows.push([`CD · ${r.id}`, r.code === 0 ? 'pass' : 'fail', `${cd.env} · ${r.ms}ms`]);
  } else {
    rows.push(['CD (post-deploy)', 'not run', '—']);
  }
  const scan = last.scan;
  if (scan) {
    const auto = (scan.checklist || []).filter((c) => /Automation|API testing/.test(c.area) && /fail|❌/i.test(String(c.result)));
    rows.push(['Review — test checks', auto.length ? 'findings' : 'clean', auto.length ? auto.map((c) => c.item).join('; ') : 'weak, skipped, sleep, pause, URL credentials']);
  }
  return rows;
}

function main() {
  const opts = parseArgs(process.argv);
  if (opts.help) {
    console.log('run-qa-report.mjs [--ticket <KEY>] [--pdf]');
    process.exit(0);
  }
  const ticket = opts.ticket || ticketFromBranch(branchName()) || 'qa';
  const last = {
    tests: readJson('.cursor/last-run/tests.json'),
    regression: readJson('.cursor/last-run/affected.json'),
    cd: readJson('.cursor/last-run/cd.json'),
    scan: readJson('.cursor/last-run/code-review-scan.json'),
  };
  const scopeRel = `docs/reports/${ticket}-test-scope.md`;
  const scope = fs.existsSync(path.join(process.cwd(), scopeRel)) ? fs.readFileSync(path.join(process.cwd(), scopeRel), 'utf8').trim() : null;
  const rows = buildRows(last);
  const failed = rows.filter((r) => r[1] === 'fail').length;

  const table = ['| Layer | Result | Evidence |', '|---|---|---|', ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');
  console.log(`# QA report — ${ticket}`);
  console.log('');
  console.log(table);
  console.log('');
  console.log(`Overall: **${failed ? `${failed} failing` : rows.some((r) => r[1] === 'pass') ? 'pass' : 'nothing run yet'}**`);

  if (!opts.pdf) {
    console.log('');
    console.log('Reply `/qa report yes` to write the PDF.');
    process.exit(0);
  }
  const md = [
    `# QA report — ${ticket}`,
    '',
    `Generated ${new Date().toISOString()} from script runs only. "not run" means no run was recorded.`,
    '',
    '## Results',
    '',
    table,
    '',
    '## Scope and test cases',
    '',
    scope || `_No ${scopeRel}. Run /qa ${ticket} to create it._`,
    '',
    '## Failures',
    '',
    failed ? rows.filter((r) => r[1] === 'fail').map((r) => `- ${r[0]}: ${r[2]}`).join('\n') : 'None recorded.',
    '',
    '## Not covered',
    '',
    last.regression?.uncovered?.length ? last.regression.uncovered.map((f) => `- ${f}`).join('\n') : 'No gaps recorded.',
    '',
    'Manual and exploratory QA are still required.',
    '',
  ].join('\n');
  const dir = path.join(process.cwd(), 'docs', 'reports');
  fs.mkdirSync(dir, { recursive: true });
  const rel = `docs/reports/${ticket}-qa-report.md`;
  fs.writeFileSync(path.join(process.cwd(), rel), md);
  console.log('');
  console.log(`Wrote ${rel}`);
  const r = spawnSync(process.execPath, [path.join(here, 'md-to-pdf.mjs'), rel], { cwd: process.cwd(), encoding: 'utf8', timeout: 180_000 });
  const out = `${r.stdout || ''}${r.stderr || ''}`.trim();
  if (out) console.log(out);
  if (r.status !== 0) console.log(`Markdown saved at ${rel}. PDF was not written.`);
  process.exit(0);
}

const entry = process.argv[1] ? path.resolve(process.argv[1]) : '';
if (entry === fileURLToPath(import.meta.url)) main();
