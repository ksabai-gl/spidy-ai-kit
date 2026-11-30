#!/usr/bin/env node
/**
 * Preview a feature-branch push, then push only with --apply.
 * No merge, no --force.
 *
 *   node .cursor/scripts/run-push.mjs
 *   node .cursor/scripts/run-push.mjs --apply --base master
 */
import { spawnSync } from 'node:child_process';
import { defaultBase } from './run-meta.mjs';

const NEVER = [
  /(^|\/)\.env($|\.)/i,
  /credential/i,
  /(^|\/)mcp\.json$/i,
  /(^|\/)coverage\//,
  /(^|\/)node_modules\//,
  /^docs\/reports\//,
];
const KIT = [
  /(^|\/)AGENTS\.md$/i,
  /(^|\/)CLAUDE\.md$/i,
  /^\.cursor\//,
  /^\.claude\//,
  /^\.github\/prompts\//,
  /^\.github\/copilot-instructions\.md$/i,
  /^docs\/command-rules\.md$/,
  /^\.scaffold-ai-context\//,
];

function parseArgs(argv) {
  const opts = { apply: false, base: null, help: false };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--apply') opts.apply = true;
    else if (argv[i] === '--base') opts.base = argv[++i] || opts.base;
    else if (argv[i] === '--help' || argv[i] === '-h') opts.help = true;
  }
  if (!opts.base) opts.base = defaultBase();
  return opts;
}

function git(args) {
  return spawnSync('git', ['-c', 'credential.helper=', '-c', 'core.askPass=', ...args], {
    cwd: process.cwd(),
    encoding: 'utf8',
    timeout: 60_000,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'Never' },
  });
}

function gitOut(args) {
  const result = git(args);
  return result.status === 0 ? (result.stdout || '').trim() : '';
}

function classify(file) {
  if (NEVER.some((re) => re.test(file))) return 'secret';
  if (KIT.some((re) => re.test(file))) return 'kit';
  return 'ticket';
}

function resolveBase(name) {
  for (const candidate of [`origin/${name}`, name]) {
    if (git(['rev-parse', '--verify', '--quiet', candidate]).status === 0) return candidate;
  }
  return null;
}

function main() {
  const opts = parseArgs(process.argv);
  if (opts.help) {
    console.log('run-push.mjs [--apply] [--base master]');
    process.exit(0);
  }
  if (git(['rev-parse', '--is-inside-work-tree']).status !== 0) {
    console.error('Not a git repository.');
    process.exit(1);
  }

  const branch = gitOut(['branch', '--show-current']);
  console.log('# Push preview');
  console.log('');
  console.log(`Branch: ${branch || '(detached)'}`);
  console.log(`Base: ${opts.base}`);

  if (!branch || branch === opts.base || branch === 'master' || branch === 'main') {
    console.error(`Refusing to push from ${branch || 'a detached HEAD'}. Use a feature branch.`);
    process.exit(1);
  }

  const baseRef = resolveBase(opts.base);
  const files = baseRef
    ? gitOut(['diff', '--name-only', `${baseRef}...HEAD`]).split(/\r?\n/).map((s) => s.trim()).filter(Boolean)
    : [];
  const blocked = files.filter((file) => classify(file) !== 'ticket');
  console.log('');
  console.log('Commits to push');
  const log = baseRef ? gitOut(['log', '--oneline', `${baseRef}..HEAD`]) : '';
  console.log(log || '(none, or base ref is missing)');
  console.log('');
  console.log('Files in those commits');
  if (files.length === 0) console.log('(none)');
  else for (const file of files) console.log(`- ${file}  ${classify(file)}`);

  if (blocked.length) {
    console.error('');
    console.error('Refusing to push kit, secret, or report files that are already in the commits.');
    process.exit(1);
  }
  if (!opts.apply) {
    console.log('');
    console.log('Preview only. No merge, no --force. Re-run with --apply to push.');
    process.exit(0);
  }
  if (!log) {
    console.error('Nothing to push.');
    process.exit(1);
  }

  const fetch = git(['fetch', 'origin']);
  if (fetch.status !== 0) {
    const detail = `${fetch.stderr || ''}${fetch.stdout || ''}${fetch.error ? fetch.error.message : ''}`.trim();
    console.error(detail || 'git fetch failed');
    process.exit(fetch.status || 1);
  }
  if (git(['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}']).status === 0) {
    const pull = git(['pull', '--ff-only']);
    if (pull.status !== 0) {
      console.error((pull.stderr || pull.stdout || 'git pull --ff-only failed').trim());
      process.exit(pull.status || 1);
    }
  }
  const push = git(['push', '-u', 'origin', 'HEAD']);
  const out = `${push.stdout || ''}${push.stderr || ''}`.trim();
  if (out) console.log(out);
  process.exit(push.status === 0 ? 0 : push.status || 1);
}

main();
