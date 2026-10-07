#!/usr/bin/env node
/**
 * /setup-context — list child repos under a root and print the install command.
 * --apply installs kit files only on children that do not have kit yet.
 * Does not overwrite AGENTS.md.
 *
 *   node .cursor/scripts/run-setup-context.mjs
 *   node .cursor/scripts/run-setup-context.mjs --root <repos-root>
 *   node .cursor/scripts/run-setup-context.mjs --repo <repo-path>
 *   node .cursor/scripts/run-setup-context.mjs --apply
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const MANIFESTS = [
  'package.json',
  'pom.xml',
  'build.gradle',
  'settings.gradle',
  'pyproject.toml',
  'Cargo.toml',
  'go.mod',
];

const ITEMS = [
  ['AGENTS.md', 'AGENTS.md'],
  ['.cursor/commands/', '.cursor/commands'],
  ['.github/prompts/', '.github/prompts'],
  ['.github/copilot-instructions.md', '.github/copilot-instructions.md'],
  ['.github/instructions/', '.github/instructions'],
  ['.claude/commands/', '.claude/commands'],
  ['docs/command-rules.md', 'docs/command-rules.md'],
  ['.cursor/hooks.json', '.cursor/hooks.json'],
  ['.claude/settings.json', '.claude/settings.json'],
  ['.github/hooks/token-usage.json', '.github/hooks/token-usage.json'],
  ['skills-lock.json', 'skills-lock.json'],
];

function parseArgs(argv) {
  const opts = { apply: false, kit: null, repo: null, root: null, help: false };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--apply') opts.apply = true;
    else if (argv[i] === '--kit') opts.kit = argv[++i] || null;
    else if (argv[i] === '--repo') opts.repo = argv[++i] || null;
    else if (argv[i] === '--root') opts.root = argv[++i] || null;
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

// Returns every sibling folder containing context-kit/scaffold/scaffold-ai-context.mjs —
// not just the first match. Multiple kit clones under the same parent dir (e.g. an old
// stale clone alongside the one you're actively editing) must never be silently
// disambiguated by directory listing order; the caller decides what to do with 2+.
function siblingKits(start) {
  const parent = path.dirname(path.resolve(start));
  let names = [];
  try {
    names = fs.readdirSync(parent);
  } catch {
    return [];
  }
  const found = [];
  for (const name of names) {
    const candidate = path.join(parent, name, 'context-kit', 'scaffold', 'scaffold-ai-context.mjs');
    if (fs.existsSync(candidate)) found.push(path.join(parent, name));
  }
  return found;
}

// Returns { kit, ambiguous }. `kit` is the resolved path, or null if unresolved/ambiguous.
// `ambiguous` is the candidate list only when 2+ sibling kits were found with no other
// signal (no --kit, no AI_KIT_PATH, no .ai-kit.json) to pick between them.
function resolveKit(explicit, start) {
  if (explicit) return { kit: path.resolve(explicit), ambiguous: null };
  if (process.env.AI_KIT_PATH) return { kit: path.resolve(process.env.AI_KIT_PATH), ambiguous: null };
  const walked = walkKitConfig(start);
  if (walked) return { kit: walked, ambiguous: null };
  const candidates = siblingKits(start);
  if (candidates.length === 1) return { kit: candidates[0], ambiguous: null };
  if (candidates.length > 1) return { kit: null, ambiguous: candidates };
  return { kit: null, ambiguous: null };
}

function resolveRoot(explicit, kit, cwd) {
  if (explicit) return path.resolve(explicit);
  if (process.env.AI_CONTEXT_REPOS_ROOT) return path.resolve(process.env.AI_CONTEXT_REPOS_ROOT);
  if (kit) return path.dirname(path.resolve(kit));
  return path.dirname(path.resolve(cwd));
}

function hasManifest(dir) {
  return MANIFESTS.some((name) => fs.existsSync(path.join(dir, name)));
}

function hasKit(dir) {
  return (
    fs.existsSync(path.join(dir, '.cursor', 'commands')) ||
    fs.existsSync(path.join(dir, '.scaffold-ai-context')) ||
    fs.existsSync(path.join(dir, 'skills-lock.json'))
  );
}

function isKitDir(dir, kit) {
  const name = path.basename(dir);
  return path.resolve(dir) === path.resolve(kit) || name === 'ai-kit' || name === 'ai-context-kit';
}

function childDirs(root) {
  let names = [];
  try {
    names = fs.readdirSync(root, { withFileTypes: true });
  } catch {
    return [];
  }
  return names.filter((entry) => entry.isDirectory()).map((entry) => path.join(root, entry.name));
}

function classify(dir, kit) {
  const name = path.basename(dir);
  if (isKitDir(dir, kit)) return { name, dir, action: 'skip', reason: 'kit itself', hasKit: '—' };
  if (!hasManifest(dir)) return { name, dir, action: 'skip', reason: 'no build manifest', hasKit: 'no' };
  if (hasKit(dir)) return { name, dir, action: 'has-kit', reason: 'use /sync-context', hasKit: 'yes' };
  return { name, dir, action: 'install', reason: 'no kit yet', hasKit: 'no' };
}

function itemState(root, rel) {
  return fs.existsSync(path.join(root, rel)) ? 'present' : 'missing';
}

function runScaffold(scaffold, repo) {
  const result = spawnSync(process.execPath, [scaffold, '--repo', repo, '--apply', '--force', '--confirm-overwrite'], {
    cwd: repo,
    encoding: 'utf8',
  });
  const out = `${result.stdout || ''}${result.stderr || ''}`.trim();
  if (out) console.log(out);
  return result.status === 0 ? 0 : result.status || 1;
}

function printCopyLine(scriptHint, kit, extraFlag, extraVal) {
  const parts = ['node', scriptHint, '--kit', kit];
  if (extraFlag) parts.push(extraFlag, extraVal);
  console.log('Copy this command (or reply /setup-context yes):');
  console.log(parts.join(' '));
}

function main() {
  const opts = parseArgs(process.argv);
  if (opts.help) {
    console.log('run-setup-context.mjs [--apply] [--kit <path>] [--root <path>] [--repo <path>]');
    process.exit(0);
  }
  const cwd = process.cwd();
  const start = opts.repo ? path.resolve(opts.repo) : cwd;
  const resolved = resolveKit(opts.kit, start);
  if (resolved.ambiguous) {
    console.error(`Found ${resolved.ambiguous.length} possible ai-kit folders next to this repo — refusing to guess:`);
    for (const c of resolved.ambiguous) console.error(`  - ${c}`);
    console.error('Pick one: pass --kit <path>, set AI_KIT_PATH, or add .ai-kit.json { "kitPath": "<path>" } to this repo.');
    process.exit(1);
  }
  const kit = resolved.kit;
  if (!kit) {
    console.error('Cannot find ai-kit. Set AI_KIT_PATH, .ai-kit.json kitPath, or pass --kit.');
    process.exit(1);
  }
  const scaffold = path.join(kit, 'context-kit', 'scaffold', 'scaffold-ai-context.mjs');
  if (!fs.existsSync(scaffold)) {
    console.error('scaffold-ai-context.mjs was not found at that kit path.');
    process.exit(1);
  }
  const scriptHint = path.join(cwd, '.cursor', 'scripts', 'run-setup-context.mjs');
  const scriptForCopy = fs.existsSync(scriptHint)
    ? scriptHint
    : path.join(kit, 'context-kit', 'scaffold', 'template-packs', 'shared', '.cursor', 'scripts', 'run-setup-context.mjs');

  if (opts.repo) {
    const repo = path.resolve(opts.repo);
    if (!fs.existsSync(repo)) {
      console.error(`Repo path does not exist: ${repo}`);
      process.exit(1);
    }
    console.log('# Setup context — one repo');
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
    printCopyLine(scriptForCopy, kit, '--repo', repo);
    console.log('');
    console.log('Will skip: AGENTS.md (user-owned).');
    if (!opts.apply) {
      console.log('');
      console.log('Preview only. Reply /setup-context yes to install.');
      process.exit(0);
    }
    process.exit(runScaffold(scaffold, repo));
  }

  const root = resolveRoot(opts.root, kit, cwd);
  if (!fs.existsSync(root)) {
    console.error(`Repos root does not exist: ${root}`);
    process.exit(1);
  }
  const rows = childDirs(root).map((dir) => classify(dir, kit));
  const installs = rows.filter((row) => row.action === 'install');
  const hasKitRows = rows.filter((row) => row.action === 'has-kit');
  const skips = rows.filter((row) => row.action === 'skip');

  console.log('# Setup context — child repos');
  console.log('');
  console.log(`Kit: ${kit}`);
  console.log(`Repos root: ${root}`);
  console.log('');
  console.log('| Repo | Has kit? | Action |');
  console.log('|------|----------|--------|');
  for (const row of rows) {
    console.log(`| ${row.name} | ${row.hasKit} | ${row.action} (${row.reason}) |`);
  }
  console.log('');
  console.log(`Will install (no kit yet): ${installs.length}`);
  console.log(`Already has kit (use /sync-context): ${hasKitRows.length}`);
  console.log(`Skipped: ${skips.length}`);
  console.log('');
  printCopyLine(scriptForCopy, kit, '--root', root);
  console.log('');
  console.log('Will skip: AGENTS.md (user-owned). One repo only: add --repo <path>.');
  if (!opts.apply) {
    console.log('');
    console.log('Preview only. Reply /setup-context yes to install the "Will install" repos.');
    process.exit(0);
  }
  if (!installs.length) {
    console.log('Nothing to install. Use /sync-context for one repo or /sync-context-all to refresh.');
    process.exit(0);
  }
  let failed = 0;
  for (const row of installs) {
    console.log('');
    console.log(`=== ${row.name} ===`);
    if (runScaffold(scaffold, row.dir) !== 0) failed += 1;
  }
  console.log('');
  console.log(`Done. Installed ${installs.length - failed} / ${installs.length}. Failed ${failed}.`);
  process.exit(failed ? 1 : 0);
}

main();
