#!/usr/bin/env node
/**
 * Metrics for /final-report. Does not invent a summary and does not edit files.
 *
 *   node .cursor/scripts/run-final-report.mjs
 *   node .cursor/scripts/run-final-report.mjs --base master
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const opts = { base: 'master' };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--base') opts.base = argv[++i] || opts.base;
    else if (argv[i] === '--help' || argv[i] === '-h') opts.help = true;
  }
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
    gitText(['diff', '--name-only', `${base}...HEAD`]),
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

function main() {
  const opts = parseArgs(process.argv);
  if (opts.help) {
    console.log('run-final-report.mjs [--base master]');
    process.exit(0);
  }

  const branch = gitText(['branch', '--show-current']) || '(not a git repo)';
  const files = changedFiles(opts.base);
  console.log('# Final report');
  console.log('');
  console.log(`Branch: ${branch}`);
  console.log('');
  console.log('## Changes');
  if (files.length === 0) console.log('(no changed files detected)');
  else for (const file of files) console.log(`- ${file}`);
  console.log('');
  console.log('## Token usage');

  const summarize = path.join(process.cwd(), '.cursor', 'hooks', 'token-usage-summarize.mjs');
  if (!fs.existsSync(summarize)) {
    console.log('Token log script is not in this repo. Omit token rows.');
    process.exit(0);
  }
  const result = spawnSync(process.execPath, [summarize], {
    cwd: process.cwd(),
    encoding: 'utf8',
  });
  const out = `${result.stdout || ''}${result.stderr || ''}`.trim();
  console.log(out || '(no measured token rows)');
  process.exit(result.status === 0 || result.status === null ? 0 : result.status);
}

main();
