#!/usr/bin/env node
/**
 * Preview a Conventional Commit, then create it only with --apply.
 * Does not run the quality gate and does not push.
 *
 *   node .cursor/scripts/run-commit.mjs
 *   node .cursor/scripts/run-commit.mjs --apply
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { executeTask, planChecks, usesTypeScript } from './detect-checks.mjs';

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
  /(^|\/)copilot-instructions\.md$/i,
  /^\.cursor\//,
  /^\.claude\//,
  /^\.github\/prompts\//,
  /^\.github\/instructions\//,
  /^docs\/command-rules\.md$/,
  /^\.scaffold-ai-context\//,
];

function parseArgs(argv) {
  return { apply: argv.includes('--apply'), help: argv.includes('--help') || argv.includes('-h') };
}

function git(args) {
  return spawnSync('git', ['-c', 'credential.helper=', '-c', 'core.askPass=', ...args], {
    cwd: process.cwd(),
    encoding: 'utf8',
    timeout: 20_000,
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
  if (file.endsWith('.md')) return 'docs';
  return 'ticket';
}

function changedFiles() {
  const lines = [
    ...gitOut(['diff', '--name-only', '--cached']).split(/\r?\n/),
    ...gitOut(['diff', '--name-only']).split(/\r?\n/),
    ...gitOut(['ls-files', '--others', '--exclude-standard']).split(/\r?\n/),
  ];
  return [...new Set(lines.map((line) => line.trim()).filter(Boolean))];
}

function ticketKey(branch) {
  const match = branch.match(/[A-Z][A-Z0-9]+-\d+/i);
  return match ? match[0].toUpperCase() : null;
}

function commitType(files, branch) {
  if (files.length && files.every((file) => /\.(test|spec)\./.test(file))) return 'test';
  if (files.length && files.every((file) => file.endsWith('.md'))) return 'docs';
  if (/^(fix|bugfix|hotfix)\//i.test(branch)) return 'fix';
  if (/^(feature|feat)\//i.test(branch)) return 'feat';
  return 'chore';
}

function detectPm(root) {
  if (fs.existsSync(path.join(root, 'pnpm-lock.yaml'))) return 'pnpm';
  if (fs.existsSync(path.join(root, 'yarn.lock'))) return 'yarn';
  if (fs.existsSync(path.join(root, 'package.json'))) return 'npm';
  return null;
}

function readScripts(root) {
  const file = path.join(root, 'package.json');
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8')).scripts || {};
  } catch {
    return null;
  }
}

function pmRun(pm, script) {
  if (pm === 'yarn') return { cmd: 'yarn', args: [script] };
  if (pm === 'pnpm') return { cmd: 'pnpm', args: ['run', script] };
  return { cmd: 'npm', args: ['run', script] };
}

function installCommand(pm) {
  if (pm === 'yarn') return 'yarn add -D eslint prettier';
  if (pm === 'pnpm') return 'pnpm add -D eslint prettier';
  return 'npm install -D eslint prettier';
}

function typecheckInstallCommand(pm) {
  if (pm === 'yarn') return 'yarn add -D typescript';
  if (pm === 'pnpm') return 'pnpm add -D typescript';
  return 'npm install -D typescript';
}

function typecheckName(scripts) {
  return ['typecheck', 'type-check', 'check-types'].find((name) => scripts[name]) || null;
}

function formatCheckName(scripts) {
  for (const name of ['format:check', 'prettier:check']) {
    if (scripts[name]) return name;
  }
  for (const name of ['format', 'prettier']) {
    if (scripts[name] && /--check\b/.test(String(scripts[name]))) return name;
  }
  if (scripts.format || scripts.prettier) return 'writes';
  return null;
}

function runNpmScript(pm, script) {
  const spec = pmRun(pm, script);
  const result = spawnSync(spec.cmd, spec.args, {
    cwd: process.cwd(),
    encoding: 'utf8',
    shell: process.platform === 'win32',
    timeout: 180_000,
  });
  return result.status === 0;
}

function formatExtra(tasks) {
  const lines = [];
  let failed = false;
  for (const item of tasks) {
    const label = `${item.check} (${item.ecosystem})`;
    if (item.skip) {
      lines.push(`- ${label}: skipped (${item.detail})`);
      if (item.install) lines.push(`Install yourself, or skip: ${item.install}`);
      continue;
    }
    if (process.env.AI_KIT_PLAN_ONLY === '1') {
      lines.push(`- ${label}: planned (${item.display})`);
      continue;
    }
    const ran = executeTask(item);
    if (ran.missing) {
      lines.push(`- ${label}: skipped (${item.cmd} is not on PATH). Install yourself, or skip: ${item.display}`);
      continue;
    }
    lines.push(`- ${label}: ${ran.code === 0 ? 'pass' : 'fail'} (${item.display})`);
    if (ran.code !== 0) failed = true;
  }
  return { lines, failed };
}

function prechecks() {
  const root = process.cwd();
  const pm = detectPm(root);
  const scripts = readScripts(root);
  const extra = formatExtra(planChecks(root, { gate: false }));
  if (!pm || !scripts) {
    if (extra.lines.length === 0) return { failed: false, lines: ['Prechecks: skipped (no build manifest)'] };
    return { failed: extra.failed, lines: ['Prechecks', ...extra.lines] };
  }
  const lines = ['Prechecks'];
  let failed = false;
  if (!scripts.lint) lines.push('- lint: skipped (no lint script)');
  else {
    const ok = runNpmScript(pm, 'lint');
    lines.push(`- lint: ${ok ? 'pass' : 'fail'}`);
    if (!ok) failed = true;
  }
  const formatName = formatCheckName(scripts);
  if (formatName === 'writes') {
    lines.push('- format: skipped (format script writes files; use format:check)');
  } else if (!formatName) {
    lines.push('- format: skipped (no format:check or prettier:check script)');
  } else {
    const ok = runNpmScript(pm, formatName);
    lines.push(`- format: ${ok ? 'pass' : 'fail'} (${formatName})`);
    if (!ok) failed = true;
  }
  const typeName = typecheckName(scripts);
  if (!typeName) lines.push('- typecheck: skipped (no typecheck, type-check, or check-types script)');
  else {
    const ok = runNpmScript(pm, typeName);
    lines.push(`- typecheck: ${ok ? 'pass' : 'fail'} (${typeName})`);
    if (!ok) failed = true;
  }
  if (!scripts.lint || !formatName) {
    lines.push(
      `Install yourself, or skip: ${installCommand(pm)}`,
    );
    lines.push(
      'Then add package.json scripts named lint and format:check. This script does not install them.',
    );
  }
  if (!typeName && usesTypeScript(root)) {
    lines.push(`Install yourself, or skip: ${typecheckInstallCommand(pm)}`);
    lines.push(
      'Then add a package.json script named typecheck, for example "typecheck": "tsc --noEmit". This script does not install it.',
    );
  }
  lines.push(...extra.lines);
  if (extra.failed) failed = true;
  return { failed, lines };
}

function messageFor(files, branch) {
  const type = commitType(files, branch);
  const key = ticketKey(branch);
  const subject = files.length === 1 ? `update ${files[0]}` : `update ${files.length} files`;
  return key ? `${type}(${key}): ${subject}` : `${type}: ${subject}`;
}

function main() {
  const opts = parseArgs(process.argv);
  if (opts.help) {
    console.log('run-commit.mjs [--apply]');
    process.exit(0);
  }
  if (git(['rev-parse', '--is-inside-work-tree']).status !== 0) {
    console.error('Not a git repository.');
    process.exit(1);
  }

  const checks = prechecks();
  const branch = gitOut(['branch', '--show-current']) || '(detached)';
  const files = changedFiles();
  const safe = files.filter((file) => classify(file) === 'ticket' || classify(file) === 'docs');
  const refused = files.filter((file) => !safe.includes(file));
  const message = safe.length ? messageFor(safe, branch) : '';

  console.log('# Commit preview');
  console.log('');
  for (const line of checks.lines) console.log(line);
  console.log('');
  console.log(`Branch: ${branch}`);
  console.log(`Ticket: ${ticketKey(branch) || 'none'}`);
  console.log('');
  console.log('Will commit');
  if (safe.length === 0) console.log('(none)');
  else for (const file of safe) console.log(`- ${file}  ${classify(file)}`);
  console.log('');
  console.log('Will leave out');
  if (refused.length === 0) console.log('(none)');
  else for (const file of refused) console.log(`- ${file}  ${classify(file)}`);
  console.log('');
  if (message) console.log(`Message: ${message}`);
  else console.log('Message: (nothing safe to commit)');

  if (checks.failed) {
    console.error('Prechecks failed. Nothing was committed.');
    process.exit(1);
  }

  if (!opts.apply) {
    console.log('');
    console.log('Preview only. Nothing was committed. Reply /commit yes to commit the Will commit files. This does not push.');
    process.exit(safe.length ? 0 : 1);
  }

  if (safe.length === 0) {
    console.error('Refusing to commit. No ticket or docs files to stage.');
    process.exit(1);
  }
  const staged = new Set(
    gitOut(['diff', '--name-only', '--cached']).split(/\r?\n/).map((line) => line.trim()).filter(Boolean),
  );
  for (const file of refused) {
    if (staged.has(file)) git(['restore', '--staged', '--', file]);
  }
  const add = git(['add', '--', ...safe]);
  if (add.status !== 0) {
    console.error(add.stderr || add.stdout || 'git add failed');
    process.exit(add.status || 1);
  }
  const commit = git(['commit', '-m', message, '--', ...safe]);
  const out = `${commit.stdout || ''}${commit.stderr || ''}`.trim();
  if (out) console.log(out);
  if (commit.status !== 0) process.exit(commit.status || 1);
  console.log(`Committed ${gitOut(['rev-parse', '--short', 'HEAD'])}`);
  process.exit(0);
}

main();
