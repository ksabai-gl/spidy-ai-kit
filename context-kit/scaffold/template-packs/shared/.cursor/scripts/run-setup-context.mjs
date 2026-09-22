#!/usr/bin/env node
/**
 * Preview a first-time kit install, then run the scaffold only with --apply.
 * Does not overwrite AGENTS.md (no --overwrite-agents).
 *
 *   node .cursor/scripts/run-setup-context.mjs
 *   node .cursor/scripts/run-setup-context.mjs --apply
 *   node .cursor/scripts/run-setup-context.mjs --repo C:\ICIMS\person-spa
 *   node .cursor/scripts/run-setup-context.mjs --kit D:\ai-kit --apply
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ITEMS = [
  ['AGENTS.md', 'AGENTS.md'],
  ['.cursor/commands/', '.cursor/commands'],
  ['.github/prompts/', '.github/prompts'],
  ['.claude/commands/', '.claude/commands'],
  ['docs/command-rules.md', 'docs/command-rules.md'],
  ['skills-lock.json', 'skills-lock.json'],
  ['.cursor/hooks.json', '.cursor/hooks.json'],
];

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

function resolveKit(explicit, start) {
  if (explicit) return path.resolve(explicit);
  if (process.env.AI_KIT_PATH) return path.resolve(process.env.AI_KIT_PATH);
  return walkKitConfig(start) || siblingKit(start);
}

function itemState(root, rel) {
  return fs.existsSync(path.join(root, rel)) ? 'present' : 'missing';
}

function main() {
  const opts = parseArgs(process.argv);
  if (opts.help) {
    console.log('run-setup-context.mjs [--apply] [--kit <path>] [--repo <path>]');
    process.exit(0);
  }
  const repo = path.resolve(opts.repo || process.cwd());
  if (!fs.existsSync(repo)) {
    console.error(`Repo path does not exist: ${repo}`);
    process.exit(1);
  }
  const kit = resolveKit(opts.kit, repo);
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
  console.log('# Setup context preview');
  console.log('');
  console.log(`Repo: ${repo}`);
  console.log(`Kit: ${kit}`);
  console.log('');
  console.log('| Item | State |');
  console.log('|------|-------|');
  for (const [label, rel] of ITEMS) {
    console.log(`| ${label} | ${itemState(repo, rel)} |`);
  }
  console.log('');
  console.log('Will apply');
  console.log(command.join(' '));
  console.log('');
  console.log('Will skip');
  console.log('- AGENTS.md (user-owned). Pass --overwrite-agents only when you mean to replace it.');
  if (!fs.existsSync(scaffold)) {
    console.error('scaffold-ai-context.mjs was not found at that kit path.');
    process.exit(1);
  }
  if (!opts.apply) {
    console.log('');
    console.log('Preview only. Reply /setup-context yes to install kit files. This does not overwrite AGENTS.md.');
    process.exit(0);
  }
  const result = spawnSync(process.execPath, command.slice(1), {
    cwd: repo,
    encoding: 'utf8',
  });
  const out = `${result.stdout || ''}${result.stderr || ''}`.trim();
  if (out) console.log(out);
  process.exit(result.status === 0 ? 0 : result.status || 1);
}

main();
