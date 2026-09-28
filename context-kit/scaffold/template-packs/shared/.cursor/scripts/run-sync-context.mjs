#!/usr/bin/env node
/**
 * Preview the scaffold refresh command, then run it only with --apply.
 * Does not overwrite AGENTS.md (no --overwrite-agents).
 *
 *   node .cursor/scripts/run-sync-context.mjs
 *   node .cursor/scripts/run-sync-context.mjs --apply
 *   node .cursor/scripts/run-sync-context.mjs --kit D:\ai-kit
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const opts = { apply: false, kit: null, repo: null, help: false };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--apply') opts.apply = true;
    else if (argv[i] === '--kit') opts.kit = argv[++i] || null;
    else if (argv[i] === '--repo') opts.repo = argv[++i] || null;
    else if (argv[i] === '--help' || argv[i] === '-h') opts.help = true;
  }
  return opts;
}

function readKitPath(file) {
  try {
    const json = JSON.parse(fs.readFileSync(file, 'utf8'));
    return json.kitPath || json.kit || null;
  } catch {
    return null;
  }
}

function walkKitConfig(start) {
  let dir = path.resolve(start);
  for (let i = 0; i < 8; i++) {
    const file = path.join(dir, '.ai-kit.json');
    if (fs.existsSync(file)) {
      const found = readKitPath(file);
      if (found) return found;
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

function siblingKit(start) {
  const parent = path.dirname(path.resolve(start));
  let names = [];
  try {
    names = fs.readdirSync(parent);
  } catch {
    return null;
  }
  for (const name of names) {
    const candidate = path.join(parent, name, 'context-kit', 'scaffold', 'scaffold-ai-context.mjs');
    if (fs.existsSync(candidate)) return path.join(parent, name);
  }
  return null;
}

function resolveKit(explicit) {
  if (explicit) return path.resolve(explicit);
  if (process.env.AI_KIT_PATH) return path.resolve(process.env.AI_KIT_PATH);
  return walkKitConfig(process.cwd()) || siblingKit(process.cwd());
}

function main() {
  const opts = parseArgs(process.argv);
  if (opts.help) {
    console.log('run-sync-context.mjs [--apply] [--kit <path>] [--repo <path>]');
    process.exit(0);
  }
  const repo = path.resolve(opts.repo || process.cwd());
  if (!fs.existsSync(repo)) {
    console.error(`Repo path does not exist: ${repo}`);
    process.exit(1);
  }
  const kit = resolveKit(opts.kit);
  if (!kit) {
    console.error('Cannot find ai-kit. Set AI_KIT_PATH, .ai-kit.json kitPath, or pass --kit.');
    process.exit(1);
  }
  const scaffold = path.join(kit, 'context-kit', 'scaffold', 'scaffold-ai-context.mjs');
  const command = [
    'node',
    scaffold,
    '--repo',
    repo,
    '--apply',
    '--force',
    '--confirm-overwrite',
  ];
  console.log('# Sync context — one repo');
  console.log('');
  console.log(`Repo: ${repo}`);
  console.log(`Kit: ${kit}`);
  console.log('');
  console.log('Copy this command (or reply /sync-context yes):');
  console.log(command.join(' '));
  console.log('');
  console.log('AGENTS.md is left unchanged.');
  if (!fs.existsSync(scaffold)) {
    console.error('scaffold-ai-context.mjs was not found at that kit path.');
    process.exit(1);
  }
  if (!opts.apply) {
    console.log('Preview only. Reply /sync-context yes to refresh this repo only.');
    process.exit(0);
  }
  const result = spawnSync(process.execPath, command.slice(1), {
    cwd: repo,
    encoding: 'utf8',
  });
  const out = `${result.stdout || ''}${result.stderr || ''}`.trim();
  if (out) console.log(out);
  if (result.status === 0) {
    console.log('');
    console.log('Spot-check after sync:');
    const checks = [
      ['.cursor/hooks.json', '.cursor/hooks.json'],
      ['.claude/settings.json', '.claude/settings.json'],
      ['.github/hooks/token-usage.json', '.github/hooks/token-usage.json'],
      ['docs/command-rules.md', 'docs/command-rules.md'],
      ['.cursor/commands/fix-terminal.md', '.cursor/commands/fix-terminal.md'],
      ['.cursor/scripts/run-fix-terminal.mjs', '.cursor/scripts/run-fix-terminal.mjs'],
    ];
    for (const [label, rel] of checks) {
      const ok = fs.existsSync(path.join(repo, rel));
      console.log(`- ${label}: ${ok ? 'present' : 'MISSING'}`);
    }
    const genCode = path.join(repo, '.cursor', 'commands', 'generate-code.md');
    if (fs.existsSync(genCode)) {
      const body = fs.readFileSync(genCode, 'utf8');
      const hasBench = /##\s*Benchmark/i.test(body) || /##\s*End every turn/i.test(body);
      console.log(`- Benchmark footer on generate-code.md: ${hasBench ? 'ok' : 'MISSING — re-sync from kit'}`);
    }
    const agents = path.join(repo, 'AGENTS.md');
    if (fs.existsSync(agents)) {
      const body = fs.readFileSync(agents, 'utf8');
      const hasRule = /Benchmark/i.test(body) && (/every turn/i.test(body) || /\b0\.H\b/.test(body) || /\b12\b/.test(body));
      console.log(`- AGENTS.md Benchmark-every-turn: ${hasRule ? 'ok' : 'check rule 12 / 0.H'}`);
    }
    console.log('AGENTS.md was not overwritten.');
  }
  process.exit(result.status === 0 ? 0 : result.status || 1);
}

main();
