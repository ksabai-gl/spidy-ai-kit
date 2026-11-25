#!/usr/bin/env node
/**
 * /check — quality gate → code review → final report. No model.
 *
 *   node .cursor/scripts/run-check.mjs                 run gate + review scan + report summary (no files written)
 *   node .cursor/scripts/run-check.mjs --apply         same, and write the review + final report PDFs
 *   node .cursor/scripts/run-check.mjs --base develop  compare with another base branch
 *   node .cursor/scripts/run-check.mjs --waive-gate    continue after a failed gate (recorded in the output)
 *
 * Stops when the gate fails (unless --waive-gate) and when the review has a Critical finding.
 * Exit code: 0 pass, 1 gate failed, 2 Critical finding, 3 a later step failed.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

export function parseArgs(argv) {
  const opts = { apply: false, base: null, waiveGate: false, help: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--apply') opts.apply = true;
    else if (a === '--waive-gate') opts.waiveGate = true;
    else if (a === '--base') opts.base = argv[++i] || null;
    else if (a === '--help' || a === '-h') opts.help = true;
  }
  return opts;
}

function run(script, args) {
  const r = spawnSync(process.execPath, [path.join(here, script), ...args], {
    cwd: process.cwd(),
    encoding: 'utf8',
    timeout: 900_000,
    maxBuffer: 8 * 1024 * 1024,
  });
  return { code: r.status === null ? 1 : r.status, out: `${r.stdout || ''}${r.stderr || ''}`.trim() };
}

function clip(text, max = 2500) {
  if (!text) return '(no output)';
  return text.length <= max ? text : `${text.slice(0, max)}\n… (truncated ${text.length - max} chars)`;
}

/** Severity counts from the scan the review step just wrote. */
export function readScanCounts(cwd = process.cwd()) {
  const file = path.join(cwd, '.cursor', 'last-run', 'code-review-scan.json');
  if (!fs.existsSync(file)) return null;
  try {
    const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
    const counts = { Critical: 0, High: 0, Medium: 0, Low: 0 };
    for (const f of doc.findings || []) if (counts[f.severity] !== undefined) counts[f.severity]++;
    return { counts, score: doc.score?.total ?? null, target: doc.score?.target ?? 85, merge: doc.merge?.mergeRecommendation || '' };
  } catch {
    return null;
  }
}

function section(title, result) {
  console.log(`## ${title} — ${result.code === 0 ? 'pass' : 'fail'}`);
  console.log('');
  console.log(clip(result.out));
  console.log('');
}

function main() {
  const opts = parseArgs(process.argv);
  if (opts.help) {
    console.log('run-check.mjs [--apply] [--base <branch>] [--waive-gate]');
    process.exit(0);
  }
  const baseArgs = opts.base ? ['--base', opts.base] : [];
  console.log('# Check');
  console.log('');

  const gate = run('run-quality-gate.mjs', baseArgs);
  section('1. Quality gate', gate);
  if (gate.code !== 0 && !opts.waiveGate) {
    console.log('Stopped: the gate failed.');
    console.log('Next: /check address, or reply "continue anyway" and run /check yes with --waive-gate');
    process.exit(1);
  }
  if (gate.code !== 0) console.log('**Gate waived by the user — recorded.**\n');

  const scan = run('code-review-scan.mjs', baseArgs);
  section('2. Code review', scan);
  const review = readScanCounts();
  if (opts.apply) {
    const pdf = run('code-review-report.mjs', ['--pdf']);
    console.log(clip(pdf.out, 600));
    console.log('');
  }
  if (review && review.counts.Critical > 0) {
    console.log(`Stopped: ${review.counts.Critical} Critical finding(s) — DO NOT MERGE.`);
    console.log('Next: fix them (/check address), then /check again');
    process.exit(2);
  }

  const report = run('run-final-report.mjs', opts.apply ? ['--pdf', ...baseArgs] : baseArgs);
  section('3. Final report', report);

  console.log('| Step | Result |');
  console.log('|---|---|');
  console.log(`| Gate | ${gate.code === 0 ? 'pass' : 'waived'} |`);
  console.log(`| Review | ${review ? `${review.score} / 100 (target ${review.target}) · High ${review.counts.High} · ${review.merge}` : 'see above'} |`);
  console.log(`| Report | ${report.code === 0 ? (opts.apply ? 'PDF written' : 'summary only — /check yes writes the PDFs') : 'failed'} |`);
  console.log('');
  console.log('_Source: terminal scripts (exit codes, not AI judgment)._');
  console.log('Next: /ship');
  process.exit(report.code === 0 ? 0 : 3);
}

const entry = process.argv[1] ? path.resolve(process.argv[1]) : '';
if (entry === fileURLToPath(import.meta.url)) main();
