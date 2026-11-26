#!/usr/bin/env node
/**
 * Write the Claude Code and Copilot copies of every command from the Cursor file.
 * Cursor (`.cursor/commands/<name>.md`) is the only file you edit.
 *
 *   npm run mirrors          write the copies
 *   npm run mirrors -- --check   list copies that are out of date (exit 1), write nothing
 *
 * Each copy keeps its own front matter (Copilot needs `mode: 'agent'`).
 * The body is the Cursor body; Copilot gets plain ASCII punctuation.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scaffoldRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');

const ASCII = [[/[—–]/g, '-'], [/→/g, '->'], [/[“”]/g, '"'], [/[‘’]/g, "'"], [/�/g, '']];

function split(text) {
  const t = String(text).replace(/\r\n/g, '\n');
  const m = t.match(/^---\n[\s\S]*?\n---\n/);
  return m ? [m[0], t.slice(m[0].length)] : ['', t];
}

function toCopilot(body) {
  let b = body.replace(/\.cursor\/commands\/([A-Za-z0-9<>_-]+)\.md/g, '.github/prompts/$1.prompt.md').replace(/\.cursor\/commands\//g, '.github/prompts/');
  // Relative link to a sibling command: (name.md) -> (name.prompt.md)
  b = b.replace(/\]\(([A-Za-z0-9_-]+)\.md([)#])/g, ']($1.prompt.md$2');
  for (const [re, s] of ASCII) b = b.replace(re, s);
  return b;
}

function toClaude(body) {
  return body.replace(/\.cursor\/commands\/([A-Za-z0-9<>_-]+)\.md/g, '.claude/commands/$1.md').replace(/\.cursor\/commands\//g, '.claude/commands/');
}

/** Folder sets: [cursorDir, claudeDir, copilotDir]. */
function folderSets() {
  const sets = [];
  const packs = path.join(scaffoldRoot, 'template-packs');
  for (const id of fs.readdirSync(packs)) {
    const p = path.join(packs, id);
    sets.push([path.join(p, '.cursor/commands'), path.join(p, '.claude/commands'), path.join(p, '.github/prompts')]);
  }
  const frag = path.join(scaffoldRoot, 'fragments');
  for (const id of fs.existsSync(frag) ? fs.readdirSync(frag) : []) {
    const p = path.join(frag, id);
    if (fs.existsSync(path.join(p, 'cursor'))) sets.push([path.join(p, 'cursor'), path.join(p, 'claude'), path.join(p, 'github')]);
  }
  return sets.filter(([c]) => fs.existsSync(c));
}

/** Find an existing file for <name> in dir (with or without .tpl / .prompt). */
function findTarget(dir, name, kind) {
  const names = kind === 'copilot'
    ? [`${name}.prompt.md`, `${name}.prompt.md.tpl`]
    : [`${name}.md`, `${name}.md.tpl`];
  for (const n of names) if (fs.existsSync(path.join(dir, n))) return path.join(dir, n);
  return null;
}

const stale = [];
let written = 0;
for (const [cursorDir, claudeDir, copilotDir] of folderSets()) {
  for (const file of fs.readdirSync(cursorDir)) {
    const m = file.match(/^(.+)\.md(\.tpl)?$/);
    if (!m) continue;
    const [fm, body] = split(fs.readFileSync(path.join(cursorDir, file), 'utf8'));
    for (const kind of ['claude', 'copilot']) {
      const dir = kind === 'claude' ? claudeDir : copilotDir;
      const target = findTarget(dir, m[1], kind);
      if (!target) continue; // only refresh copies that exist; new commands are added by hand once
      const old = fs.readFileSync(target, 'utf8');
      const [oldFm] = split(old);
      const next = (oldFm || (kind === 'copilot' ? toCopilot(fm) : fm)) + (kind === 'claude' ? toClaude(body) : toCopilot(body));
      if (next === old.replace(/\r\n/g, '\n')) continue;
      const rel = path.relative(scaffoldRoot, target).replace(/\\/g, '/');
      stale.push(rel);
      if (!check) { fs.writeFileSync(target, next); written++; }
    }
  }
}

if (check) {
  if (stale.length) {
    console.log(`${stale.length} copies are out of date. Run: npm run mirrors`);
    for (const s of stale) console.log(`- ${s}`);
    process.exit(1);
  }
  console.log('All Claude Code and Copilot copies match their Cursor file.');
} else {
  console.log(written ? `Updated ${written} copies from the Cursor files.` : 'All copies already match.');
}
