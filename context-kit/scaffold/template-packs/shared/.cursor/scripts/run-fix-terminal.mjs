#!/usr/bin/env node
/**
 * Read the last recorded run(s) of run-tests.mjs / run-quality-gate.mjs from
 * .cursor/last-run/*.json and print a consolidated failure context — so the
 * agent (on /fix-terminal address) does not need the user to re-paste terminal output.
 *
 * No model call. Read-only — never edits files, never re-runs the scripts.
 *
 *   node .cursor/scripts/run-fix-terminal.mjs
 *   node .cursor/scripts/run-fix-terminal.mjs --which tests
 *   node .cursor/scripts/run-fix-terminal.mjs --which quality-gate
 */
import fs from 'node:fs';
import path from 'node:path';

const KNOWN = ['quality-gate', 'tests'];

function parseArgs(argv) {
  const opts = { which: null, help: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--which') opts.which = argv[++i] || null;
  }
  return opts;
}

function readEntry(dir, name) {
  const file = path.join(dir, `${name}.json`);
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

function clip(text, max = 8000) {
  const t = String(text || '').trim();
  if (!t) return '(no output)';
  if (t.length <= max) return t;
  return `${t.slice(0, max)}\n… (truncated ${t.length - max} chars)`;
}

function printEntry(entry) {
  console.log(`## ${entry.check}`);
  console.log('');
  console.log(`| Field | Value |`);
  console.log(`|-------|-------|`);
  console.log(`| Command | \`${entry.command}\` |`);
  console.log(`| Exit code | **${entry.code}** |`);
  console.log(`| Duration | ${entry.ms}ms |`);
  console.log(`| Recorded at | ${entry.ts} |`);
  if (entry.files?.length) {
    console.log(`| Files | ${entry.files.map((f) => `\`${f}\``).join(', ')} |`);
  }
  console.log('');

  if (Array.isArray(entry.rows)) {
    // quality-gate: only the checks that actually failed
    const fails = entry.rows.filter((r) => r.result === 'fail');
    if (fails.length === 0) {
      console.log('_No failed check rows recorded (gate failed for another reason — see command output above)._');
      return;
    }
    for (const r of fails) {
      console.log(`### ${r.check}`);
      console.log('');
      console.log(`\`${r.command}\` — ${r.evidence}`);
      console.log('');
      console.log('```');
      console.log(clip(r.output));
      console.log('```');
      console.log('');
    }
  } else if (entry.output) {
    console.log('```');
    console.log(clip(entry.output));
    console.log('```');
    console.log('');
  }
}

function main() {
  const opts = parseArgs(process.argv);
  if (opts.help) {
    console.log(`run-fix-terminal.mjs

  --which <tests|quality-gate>   Only that recorded run (default: all failing ones)

Reads .cursor/last-run/*.json — written by run-tests.mjs and run-quality-gate.mjs.
Run one of those first if this prints nothing.
`);
    process.exit(0);
  }

  const dir = path.join(process.cwd(), '.cursor', 'last-run');
  const names = opts.which ? [opts.which] : KNOWN;
  const entries = names.map((n) => readEntry(dir, n)).filter(Boolean);
  const failing = entries.filter((e) => e.code !== 0);

  console.log('# Last terminal failure(s)');
  console.log('');

  if (entries.length === 0) {
    console.log('No recorded run in `.cursor/last-run/`.');
    console.log('');
    console.log('Run one of these first, then retry `/fix-terminal`:');
    console.log('');
    console.log('```powershell');
    console.log('node .cursor/scripts/run-quality-gate.mjs --base <base>');
    console.log('node .cursor/scripts/run-tests.mjs');
    console.log('```');
    process.exit(0);
  }

  if (failing.length === 0) {
    console.log('All recorded runs passed — nothing to fix.');
    console.log('');
    for (const e of entries) {
      console.log(`- **${e.check}**: exit 0, recorded ${e.ts}`);
    }
    process.exit(0);
  }

  for (const e of failing) {
    printEntry(e);
  }

  console.log('---');
  console.log('');
  console.log(
    'Reply `/fix-terminal address` to have the agent propose a fix from this context (preview, then stop for `yes`).',
  );
  console.log('_Source: `.cursor/last-run/*.json` (written by the real script, not AI judgment)._');

  process.exit(1);
}

main();
