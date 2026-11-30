#!/usr/bin/env node
/**
 * Terminal-first test runner — execute real test command; print output for chat.
 *
 * Usage:
 *   node .cursor/scripts/run-tests.mjs
 *   node .cursor/scripts/run-tests.mjs --files src/foo.test.ts src/bar.test.ts
 *   node .cursor/scripts/run-tests.mjs --script test:unit
 *   node .cursor/scripts/run-tests.mjs --script test:smoke --env https://qa.example.test --ci
 *
 * Prefer this after /generate-*-tests instead of asking the model to "remember" results.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { runMeta } from './run-meta.mjs';

function parseArgs(argv) {
  const opts = { files: [], script: 'test', help: false, timeoutMs: 600_000, env: null, ci: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--script') opts.script = argv[++i];
    else if (a === '--timeout-ms') opts.timeoutMs = Number(argv[++i]) || opts.timeoutMs;
    else if (a === '--env') opts.env = argv[++i] || null;
    else if (a === '--ci') opts.ci = true;
    else if (a === '--files') {
      while (argv[i + 1] && !argv[i + 1].startsWith('--')) opts.files.push(argv[++i]);
    } else if (!a.startsWith('-')) opts.files.push(a);
  }
  return opts;
}

function detectPm(root) {
  if (fs.existsSync(path.join(root, 'pnpm-lock.yaml'))) return 'pnpm';
  if (fs.existsSync(path.join(root, 'yarn.lock'))) return 'yarn';
  if (fs.existsSync(path.join(root, 'package-lock.json'))) return 'npm';
  if (fs.existsSync(path.join(root, 'package.json'))) return 'npm';
  return null;
}

function readPkg(root) {
  const p = path.join(root, 'package.json');
  if (!fs.existsSync(p)) return null;
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return null;
  }
}

function clip(text, max = 4000) {
  if (!text) return '(no output)';
  if (text.length <= max) return text;
  return `${text.slice(0, max)}\n… (truncated ${text.length - max} chars)`;
}

/** Best-effort persist so `address` can read this run without a chat re-paste. */
function persistLastRun(entry) {
  try {
    const dir = path.join(process.cwd(), '.cursor', 'last-run');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${entry.check}.json`), JSON.stringify({ ...entry, ...runMeta() }, null, 2));
  } catch {
    // never fail the real run because logging failed
  }
}

function main() {
  const opts = parseArgs(process.argv);
  if (opts.help) {
    console.log(`run-tests.mjs

  --script <name>     package.json script (default: test)
  --files <paths...>  pass paths after -- (vitest/jest style)
  --timeout-ms <n>
  --env <url>         run against a test environment (sets BASE_URL, API_BASE_URL, TEST_BASE_URL, PLAYWRIGHT_BASE_URL)
  --ci                set CI=true (headless, no watch)
`);
    process.exit(0);
  }

  const root = process.cwd();
  const pm = detectPm(root);
  const pkg = readPkg(root);
  if (!pm || !pkg?.scripts?.[opts.script]) {
    console.log(`# Tests\n\nNo script \`${opts.script}\` in package.json (pm=${pm}).\n`);
    process.exit(1);
  }

  let cmd;
  let args;
  if (pm === 'yarn') {
    cmd = 'yarn';
    args = [opts.script, ...opts.files];
  } else if (pm === 'pnpm') {
    cmd = 'pnpm';
    args = ['run', opts.script, ...(opts.files.length ? ['--', ...opts.files] : [])];
  } else {
    cmd = 'npm';
    args = ['run', opts.script, ...(opts.files.length ? ['--', ...opts.files] : [])];
  }

  const started = Date.now();
  const r = spawnSync(cmd, args, {
    cwd: root,
    encoding: 'utf8',
    shell: process.platform === 'win32',
    timeout: opts.timeoutMs,
    maxBuffer: 8 * 1024 * 1024,
    env: {
      ...process.env,
      ...(opts.ci || opts.env ? { CI: 'true' } : {}),
      ...(opts.env ? { BASE_URL: opts.env, API_BASE_URL: opts.env, TEST_BASE_URL: opts.env, PLAYWRIGHT_BASE_URL: opts.env } : {}),
    },
  });
  const code = r.status === null ? 1 : r.status;
  const out = `${r.stdout || ''}${r.stderr || ''}`.trim();
  const ms = Date.now() - started;

  persistLastRun({
    check: 'tests',
    command: [cmd, ...args].join(' '),
    code,
    ms,
    ts: new Date().toISOString(),
    files: opts.files,
    output: clip(out, 20000),
  });

  console.log(`# Tests`);
  console.log('');
  console.log(`| Field | Value |`);
  console.log(`|-------|-------|`);
  console.log(`| Command | \`${[cmd, ...args].join(' ')}\` |`);
  console.log(`| Exit | **${code}** |`);
  console.log(`| Duration | ${ms}ms |`);
  console.log(`| Files | ${opts.files.length ? opts.files.map((f) => `\`${f}\``).join(', ') : '(script default)'} |`);
  console.log(`| Result | **${code === 0 ? 'pass' : 'fail'}** |`);
  console.log('');
  console.log('## Output');
  console.log('');
  console.log('```');
  console.log(clip(out));
  console.log('```');
  console.log('');
  console.log('_Source: terminal `node .cursor/scripts/run-tests.mjs` (exit code, not AI judgment)._');

  process.exit(code === 0 ? 0 : 1);
}

main();
