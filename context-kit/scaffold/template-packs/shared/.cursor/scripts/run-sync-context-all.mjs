#!/usr/bin/env node
/**
 * Preview a kit refresh for every child repo, then apply only with --apply.
 * Repos without kit files are skipped (run /setup-context there).
 * Does not overwrite AGENTS.md.
 *
 *   node .cursor/scripts/run-sync-context-all.mjs
 *   node .cursor/scripts/run-sync-context-all.mjs --apply
 *   node .cursor/scripts/run-sync-context-all.mjs --root <repos-root> --kit <kit-path>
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

function parseArgs(argv) {
  const opts = { apply: false, kit: null, root: null, help: false, continueOnError: false };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--apply') opts.apply = true;
    else if (argv[i] === '--kit') opts.kit = argv[++i] || null;
    else if (argv[i] === '--root') opts.root = argv[++i] || null;
    else if (argv[i] === '--continue-on-error') opts.continueOnError = true;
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

function resolveRoot(explicit, kit) {
  if (explicit) return path.resolve(explicit);
  if (process.env.AI_CONTEXT_REPOS_ROOT) return path.resolve(process.env.AI_CONTEXT_REPOS_ROOT);
  return path.dirname(path.resolve(process.cwd()));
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

function classify(dir, kit) {
  const name = path.basename(dir);
  if (path.resolve(dir) === path.resolve(kit) || name === 'ai-kit' || name === 'ai-context-kit') {
    return { name, action: 'skip', reason: 'kit itself', hasKit: '—' };
  }
  if (!hasManifest(dir)) return { name, action: 'skip', reason: 'no build manifest', hasKit: 'no' };
  if (!hasKit(dir)) return { name, action: 'skip', reason: 'no kit — run /setup-context', hasKit: 'no' };
  return { name, action: 'update', reason: 'kit files present', hasKit: 'yes', dir };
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

function main() {
  const opts = parseArgs(process.argv);
  if (opts.help) {
    console.log('run-sync-context-all.mjs [--apply] [--kit <path>] [--root <path>] [--continue-on-error]');
    process.exit(0);
  }
  const resolved = resolveKit(opts.kit, process.cwd());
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
  const root = resolveRoot(opts.root, kit);
  if (!fs.existsSync(root)) {
    console.error(`Repos root does not exist: ${root}`);
    process.exit(1);
  }
  const scaffold = path.join(kit, 'context-kit', 'scaffold', 'scaffold-ai-context.mjs');
  const rows = childDirs(root).map((dir) => classify(dir, kit));
  const updates = rows.filter((row) => row.action === 'update');
  const skips = rows.filter((row) => row.action === 'skip');

  console.log('# Sync context all preview');
  console.log('');
  console.log(`Kit: ${kit}`);
  console.log(`Repos root: ${root}`);
  console.log('');
  console.log('| Repo | Has kit? | Action |');
  console.log('|------|----------|--------|');
  for (const row of rows) {
    const extra = row.action === 'skip' ? ` (${row.reason})` : '';
    console.log(`| ${row.name} | ${row.hasKit} | ${row.action}${extra} |`);
  }
  console.log('');
  console.log(`Will update: ${updates.length}`);
  console.log(`Will skip: ${skips.length}`);
  console.log('');
  console.log('AGENTS.md is left unchanged.');
  if (!fs.existsSync(scaffold)) {
    console.error('scaffold-ai-context.mjs was not found at that kit path.');
    process.exit(1);
  }
  if (!opts.apply) {
    console.log('');
    console.log('Preview only. Reply /sync-context-all yes to refresh the Will update repos.');
    process.exit(0);
  }

  let failed = 0;
  for (const row of updates) {
    const args = [scaffold, '--repo', row.dir, '--apply', '--force', '--confirm-overwrite'];
    console.log('');
    console.log(`=== ${row.name} ===`);
    const result = spawnSync(process.execPath, args, { cwd: row.dir, encoding: 'utf8' });
    const out = `${result.stdout || ''}${result.stderr || ''}`.trim();
    if (out) console.log(out);
    if (result.status !== 0) {
      failed += 1;
      console.error(`${row.name}: scaffold failed`);
      if (!opts.continueOnError) process.exit(result.status || 1);
    }
  }
  console.log('');
  console.log(`Done. Updated ${updates.length - failed} / ${updates.length}. Skipped ${skips.length}. Failed ${failed}.`);
  process.exit(failed ? 1 : 0);
}

main();
