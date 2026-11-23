#!/usr/bin/env node
/**
 * Review PDF from the last common scan. No model.
 *   node .cursor/scripts/code-review-report.mjs --pdf
 *   node .cursor/scripts/code-review-report.mjs --markdown-only
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function parseArgs(argv) {
  const opts = { pdf: false, markdownOnly: false };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--pdf') opts.pdf = true;
    else if (argv[i] === '--markdown-only') opts.markdownOnly = true;
    else if (argv[i] === '--help' || argv[i] === '-h') opts.help = true;
  }
  return opts;
}

function mdTable(headers, rows) {
  return [
    `| ${headers.join(' | ')} |`,
    `|${headers.map(() => '---').join('|')}|`,
    ...rows.map((row) => `| ${row.join(' | ')} |`),
  ].join('\n');
}

function buildMarkdown(doc) {
  const counts = doc.score?.counts || {};
  const findings = Array.isArray(doc.findings) ? doc.findings : [];
  const shared = Array.isArray(doc.shared) ? doc.shared : [];
  const findingRows = findings.length
    ? mdTable(
      ['Severity', 'Gate', 'Location', 'Rule', 'Detail'],
      findings.map((item) => [
        item.severity,
        item.fixGate,
        item.location,
        item.rule,
        String(item.problem || '').replace(/\|/g, '/'),
      ]),
    )
    : 'No common findings.';
  const sharedTable = shared.length
    ? mdTable(['File', 'Confirm'], shared.map((file) => [file, 'intended change']))
    : 'No shared, config, env, or auth files in this change.';
  const checklist = Array.isArray(doc.checklist) ? doc.checklist : [];
  const checklistTable = checklist.length
    ? mdTable(
      ['Area', 'Check', 'Result', 'Evidence'],
      checklist.map((row) => [row.area, row.item, row.result, row.evidence || '']),
    )
    : 'No checklist.';
  return [
    '<style>',
    'body{font-family:Segoe UI,Arial,sans-serif;color:#1a1a1a;}',
    'h1{color:#0b3a6a;border-bottom:3px solid #0b3a6a;}',
    'table{border-collapse:collapse;width:100%;} th,td{border:1px solid #c5d0dc;padding:6px 8px;} th{background:#0b3a6a;color:#fff;}',
    '</style>',
    '',
    '# Code review',
    '',
    `Score ${doc.score?.total ?? 0} / ${doc.score?.target ?? 85}. ${doc.merge?.mergeRecommendation || 'OK TO MERGE'}.`,
    '',
    mdTable(
      ['Severity', 'Count'],
      ['Critical', 'High', 'Medium', 'Low'].map((name) => [name, String(counts[name] || 0)]),
    ),
    '',
    '## Checklist',
    '',
    checklistTable,
    '',
    '## Findings',
    '',
    findingRows,
    '',
    '## Shared, config, env, auth',
    '',
    sharedTable,
    '',
    'Checklist follows the files in the change: frontend, backend, automation, or API tests. Shared checks run on every area.',
    '',
  ].join('\n');
}

function main() {
  const opts = parseArgs(process.argv);
  if (opts.help) {
    console.log('code-review-report.mjs [--pdf|--markdown-only]');
    process.exit(0);
  }
  const scanPath = path.join(process.cwd(), '.cursor', 'last-run', 'code-review-scan.json');
  if (!fs.existsSync(scanPath)) {
    console.error('No scan yet. Run code-review-scan.mjs first.');
    process.exit(1);
  }
  const doc = JSON.parse(fs.readFileSync(scanPath, 'utf8'));
  const dir = path.join(process.cwd(), 'docs', 'reports');
  fs.mkdirSync(dir, { recursive: true });
  const mdPath = path.join(dir, 'code-review.md');
  fs.writeFileSync(mdPath, buildMarkdown(doc));
  const rel = 'docs/reports/code-review.md';
  if (!opts.pdf) {
    console.log(`Wrote ${rel}`);
    console.log('Next: /final-report');
    process.exit(0);
  }
  const converter = path.join(path.dirname(fileURLToPath(import.meta.url)), 'md-to-pdf.mjs');
  const result = spawnSync(process.execPath, [converter, rel], {
    cwd: process.cwd(),
    encoding: 'utf8',
    timeout: 180_000,
  });
  const out = `${result.stdout || ''}${result.stderr || ''}`.trim();
  if (out) console.log(out);
  if (result.status !== 0) {
    console.log(`Markdown saved at ${rel}. PDF was not written.`);
    console.log('Next: /final-report');
    process.exit(result.status ?? 1);
  }
  console.log('Next: /final-report');
}

main();
