#!/usr/bin/env node
/**
 * Self-check for the kit sources. Read-only.
 *
 *   node scripts/validate-kit.mjs      # exits 1 on any failure
 *
 * Checks:
 *   1. Every command has front matter with a description; size <= 8 KB.
 *   2. Every agent has front matter name + description + model; size <= 6 KB.
 *   3. No unresolved {{VAR}} and no leftover repo-relative kit path (.cursor/scripts, .cursor/hooks, tools/ai-kit)
 *      in commands, agents, docs, rules or templates.
 *   4. Every <ai-kit>/<path> a command, agent or doc names exists in the kit.
 *   5. Every hook/script the templates and docs name exists.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const KIT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const COMMAND_MAX = 8 * 1024;
const AGENT_MAX = 6 * 1024;

function listMd(dir) {
  const out = [];
  const abs = path.join(KIT_ROOT, dir);
  if (!fs.existsSync(abs)) return out;
  (function walk(p) {
    for (const e of fs.readdirSync(p, { withFileTypes: true })) {
      const f = path.join(p, e.name);
      if (e.isDirectory()) walk(f);
      else if (f.endsWith('.md')) out.push(f);
    }
  })(abs);
  return out;
}

function frontMatter(text) {
  const m = String(text)
    .replace(/\r\n/g, '\n')
    .match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return null;
  const fields = {};
  for (const line of m[1].split('\n')) {
    const k = line.match(/^([A-Za-z_-]+):\s*(.*)$/);
    if (k) fields[k[1]] = k[2].trim();
  }
  return fields;
}

export function validate(root = KIT_ROOT) {
  const failures = [];
  const rel = (f) => path.relative(root, f).split(path.sep).join('/');
  const fail = (f, msg) => failures.push(`${rel(f)}: ${msg}`);

  const commands = listMd('commands');
  const agents = listMd('agents');
  if (!commands.length) failures.push('commands/: no command files');
  if (!agents.length) failures.push('agents/: no agent files');

  for (const f of commands) {
    const text = fs.readFileSync(f, 'utf8');
    const fm = frontMatter(text);
    if (!fm || !fm.description) fail(f, 'front matter with a description is required');
    if (!/^## Script first/m.test(text)) fail(f, 'missing a "## Script first" section (hybrid model)');
    if (Buffer.byteLength(text) > COMMAND_MAX) fail(f, `over the ${COMMAND_MAX / 1024} KB command budget`);
  }
  for (const f of agents) {
    const text = fs.readFileSync(f, 'utf8');
    const fm = frontMatter(text);
    for (const k of ['name', 'description', 'model']) if (!fm || !fm[k]) fail(f, `agent front matter needs "${k}"`);
    if (Buffer.byteLength(text) > AGENT_MAX) fail(f, `over the ${AGENT_MAX / 1024} KB agent budget`);
  }

  const scan = [...commands, ...agents, ...listMd('docs'), ...listMd('rules'), ...listMd('templates')];
  const LEFTOVER = [
    [/\.cursor\/scripts\//, 'repo-relative .cursor/scripts/ path (use <ai-kit>/scripts/)'],
    [/\.cursor\/hooks\//, 'repo-relative .cursor/hooks/ path (use <ai-kit>/hooks/)'],
    [/tools\/ai-kit\//, 'tools/ai-kit/ path (use <ai-kit>/scripts/)'],
    [/\.cursor\/commands\//, 'repo-relative .cursor/commands/ path (use <ai-kit>/commands/)']
  ];
  for (const f of scan) {
    const text = fs.readFileSync(f, 'utf8');
    const vars = text.match(/\{\{[A-Z][A-Z0-9_]*\}\}/g);
    if (vars) fail(f, `unresolved ${[...new Set(vars)].join(', ')}`);
    for (const [re, why] of LEFTOVER) if (re.test(text)) fail(f, why);
    for (const m of text.matchAll(
      /<ai-kit>\/((?:scripts|hooks|docs|commands|agents|rules|templates|code-review)\/[A-Za-z0-9_./-]*[A-Za-z0-9_])(?![-*A-Za-z0-9_])/g
    )) {
      const target = m[1];
      if (/[<>*]/.test(target)) continue;
      if (!fs.existsSync(path.join(root, target))) fail(f, `names <ai-kit>/${target}, which does not exist`);
    }
  }
  return failures;
}

function main() {
  const failures = validate();
  if (failures.length) {
    console.error(`ai-kit validate: ${failures.length} problem(s)\n`);
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }
  console.log('ai-kit validate: commands, agents, docs and rules are consistent.');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
