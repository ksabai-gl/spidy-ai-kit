#!/usr/bin/env node
/**
 * /final-report. No model.
 *   node .cursor/scripts/run-final-report.mjs            short chat
 *   node .cursor/scripts/run-final-report.mjs --pdf      write the shareable PDF
 *   node .cursor/scripts/run-final-report.mjs --markdown-only
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defaultBase, gitRef, ticketKey as branchTicket } from './run-meta.mjs';

function parseArgs(argv) {
  const opts = { base: null, pdf: false, markdownOnly: false };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--base') opts.base = argv[++i] || opts.base;
    else if (argv[i] === '--pdf') opts.pdf = true;
    else if (argv[i] === '--markdown-only') opts.markdownOnly = true;
    else if (argv[i] === '--help' || argv[i] === '-h') opts.help = true;
  }
  if (!opts.base) opts.base = defaultBase();
  return opts;
}

function git(args) {
  return spawnSync('git', ['-c', 'credential.helper=', '-c', 'core.askPass=', ...args], {
    cwd: process.cwd(),
    encoding: 'utf8',
    timeout: 20_000,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'Never' },
  });
}

function gitText(args) {
  const result = git(args);
  return result.status === 0 ? (result.stdout || '').trim() : '';
}

function changedFiles(base) {
  const chunks = [
    gitText(['diff', '--name-only', `${gitRef(base)}...HEAD`]),
    gitText(['diff', '--name-only', '--cached']),
    gitText(['diff', '--name-only']),
    gitText(['ls-files', '--others', '--exclude-standard']),
  ];
  const files = new Set();
  for (const chunk of chunks) {
    for (const line of chunk.split(/\r?\n/).map((s) => s.trim()).filter(Boolean)) files.add(line);
  }
  return [...files];
}

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

function latestPlan() {
  const dir = path.join(process.cwd(), 'docs', 'reports');
  if (!fs.existsSync(dir)) return null;
  const plans = fs.readdirSync(dir).filter((name) => name.endsWith('-plan.md'));
  if (!plans.length) return null;
  plans.sort((a, b) => fs.statSync(path.join(dir, b)).mtimeMs - fs.statSync(path.join(dir, a)).mtimeMs);
  return path.join(dir, plans[0]);
}

function ticketKey(planPath) {
  if (planPath) return path.basename(planPath).replace(/-plan\.md$/i, '');
  const branch = gitText(['branch', '--show-current']);
  return branchTicket(branch) || '';
}

function planResult(text) {
  const line = String(text || '').split(/\r?\n/).find((row) => /^Plan:\s*/.test(row));
  return line ? line.replace(/^Plan:\s*/, '').trim() : '';
}

function fileRows(planText, files) {
  const rows = [];
  for (const line of String(planText || '').split(/\r?\n/)) {
    const cells = line.split('|').map((cell) => cell.trim()).filter(Boolean);
    if (cells.length < 3) continue;
    if (/^file$/i.test(cells[0]) || /^-+$/.test(cells[0])) continue;
    rows.push({ file: cells[0], change: cells[2] });
  }
  if (rows.length) return rows;
  return files.map((file) => ({ file, change: 'changed' }));
}

function gateStatus() {
  const data = readJson(path.join(process.cwd(), '.cursor', 'last-run', 'quality-gate.json'));
  if (!data) return { label: 'not run', rows: [] };
  const rows = Array.isArray(data.rows) ? data.rows : [];
  const failed = data.code === 1 || rows.some((row) => row.result === 'fail');
  return { label: failed ? 'fail' : 'pass', rows };
}

function testRows() {
  const data = readJson(path.join(process.cwd(), '.cursor', 'last-run', 'tests.json'));
  if (!data) return [];
  return Array.isArray(data.rows) ? data.rows : [];
}

function tokenSummary() {
  const summarize = path.join(process.cwd(), '.cursor', 'hooks', 'token-usage-summarize.mjs');
  if (!fs.existsSync(summarize)) return null;
  const result = spawnSync(process.execPath, [summarize, '--json'], {
    cwd: process.cwd(),
    encoding: 'utf8',
    timeout: 20_000,
  });
  if (result.status !== 0) return null;
  try {
    return JSON.parse(result.stdout || '');
  } catch {
    return null;
  }
}

function mdTable(headers, rows) {
  const head = `| ${headers.join(' | ')} |`;
  const rule = `|${headers.map(() => '---').join('|')}|`;
  const body = rows.map((row) => `| ${row.join(' | ')} |`);
  return [head, rule, ...body].join('\n');
}

function cell(value) {
  return String(value ?? '').replace(/\|/g, '/').replace(/\r?\n/g, ' ');
}

function shortReport({ ticket, result, gate, rows }) {
  const lines = [
    '# Final report',
    '',
    mdTable(
      ['Item', 'What'],
      [
        ['Ticket', ticket || 'not named'],
        ['Result', result || 'not recorded'],
        ['Gate', gate],
      ],
    ),
    '',
    rows.length
      ? mdTable(['File', 'Change'], rows.map((row) => [cell(row.file), cell(row.change)]))
      : 'No changed files.',
    '',
    'Reply yes to create the PDF.',
    'Next: /commit',
    '',
  ];
  return lines.join('\n');
}

function bars(commands) {
  const max = Math.max(...commands.map((row) => row.total_tokens || 0), 0);
  if (!max) return '';
  const lines = commands.map((row) => {
    const width = Math.max(2, Math.round(((row.total_tokens || 0) / max) * 100));
    return `<div style="margin:4px 0;background:#e6eef6;"><div style="width:${width}%;background:#0b3a6a;color:#fff;padding:2px 6px;">${cell(row.command)} ${row.total_tokens}</div></div>`;
  });
  return ['', '### Token totals', '', ...lines, ''].join('\n');
}

function detailedReport({ ticket, result, planText, gate, tests, tokens, rows }) {
  const style = [
    '<style>',
    'body{font-family:Segoe UI,Arial,sans-serif;color:#1a1a1a;line-height:1.4;}',
    'h1{color:#0b3a6a;border-bottom:3px solid #0b3a6a;padding-bottom:6px;}',
    'h2{color:#0b3a6a;}',
    'table{border-collapse:collapse;width:100%;margin:8px 0 16px;}',
    'th,td{border:1px solid #c5d0dc;padding:6px 8px;text-align:left;vertical-align:top;}',
    'th{background:#0b3a6a;color:#fff;}',
    '</style>',
    '',
  ].join('\n');
  const gateRows = gate.rows.length
    ? mdTable(
      ['Check', 'Result', 'Why'],
      gate.rows.map((row) => [cell(row.check), cell(row.result), cell(row.evidence)]),
    )
    : 'Not measured.';
  const testTable = tests.length
    ? mdTable(
      ['Check', 'Result', 'Why'],
      tests.map((row) => [cell(row.check || row.command), cell(row.result), cell(row.evidence)]),
    )
    : 'Not measured.';
  const tokenRows = Array.isArray(tokens?.by_command) ? tokens.by_command : [];
  const tokenTable = tokenRows.length
    ? mdTable(
      ['Command', 'Turns', 'Input', 'Output', 'Total'],
      tokenRows.map((row) => [
        cell(row.command),
        cell(row.turns),
        cell(row.input_tokens),
        cell(row.output_tokens),
        cell(row.total_tokens),
      ]),
    )
    : 'Not measured.';
  return [
    style,
    `# Final report — ${ticket || 'not named'}`,
    '',
    result || 'Result was not recorded.',
    '',
    '## Plan',
    '',
    planText.trim() || 'No plan file.',
    '',
    '## Changed files',
    '',
    rows.length
      ? mdTable(['File', 'Change'], rows.map((row) => [cell(row.file), cell(row.change)]))
      : 'No changed files.',
    '',
    '## Quality gate',
    '',
    gateTableLabel(gate.label),
    '',
    gateRows,
    '',
    '## Tests',
    '',
    testTable,
    '',
    '## Tokens',
    '',
    tokenTable,
    bars(tokenRows),
    'Numbers come from files already on disk. Blank means not measured.',
    '',
  ].join('\n');
}

function gateTableLabel(label) {
  if (label === 'pass') return 'Gate: pass';
  if (label === 'fail') return 'Gate: fail';
  return 'Gate: not run';
}

function main() {
  const opts = parseArgs(process.argv);
  if (opts.help) {
    console.log('run-final-report.mjs [--base master] [--pdf|--markdown-only]');
    process.exit(0);
  }

  const planPath = latestPlan();
  const planText = planPath && fs.existsSync(planPath) ? fs.readFileSync(planPath, 'utf8') : '';
  const ticket = ticketKey(planPath);
  const files = changedFiles(opts.base);
  const rows = fileRows(planText, files);
  const gate = gateStatus();
  const report = {
    ticket,
    result: planResult(planText),
    planText,
    gate,
    tests: testRows(),
    tokens: tokenSummary(),
    rows,
  };

  if (!opts.pdf && !opts.markdownOnly) {
    console.log(shortReport(report));
    process.exit(0);
  }

  const name = `${ticket || 'final'}-final-report.md`;
  const dir = path.join(process.cwd(), 'docs', 'reports');
  fs.mkdirSync(dir, { recursive: true });
  const mdPath = path.join(dir, name);
  fs.writeFileSync(mdPath, detailedReport(report));
  const rel = path.relative(process.cwd(), mdPath).replace(/\\/g, '/');
  if (opts.markdownOnly) {
    console.log(`Wrote ${rel}`);
    console.log('Next: /commit');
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
    console.log('Next: /commit');
    process.exit(result.status ?? 1);
  }
  console.log('Next: /commit');
  process.exit(0);
}

main();
