import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const INSTALL = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'install.mjs');

function sandbox() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'aikit-install-'));
  const env = {
    ...process.env,
    AI_KIT_USER_HOME: path.join(root, 'user'),
    AI_KIT_HOME: path.join(root, 'ai'),
    CLAUDE_HOME: path.join(root, 'claude'),
    CURSOR_HOME: path.join(root, 'cursor'),
  };
  return { root, env, ai: env.AI_KIT_HOME, claude: env.CLAUDE_HOME, cursor: env.CURSOR_HOME };
}

const run = (sb, ...args) => spawnSync(process.execPath, [INSTALL, ...args], { env: sb.env, encoding: 'utf8' });
const manifest = (sb) => JSON.parse(fs.readFileSync(path.join(sb.ai, '.install-manifest.json'), 'utf8'));
const cleanup = (sb) => fs.rmSync(sb.root, { recursive: true, force: true });

test('install writes manifest, commands and agents; paths are rendered', () => {
  const sb = sandbox();
  try {
    const r = run(sb);
    assert.equal(r.status, 0, r.stderr + r.stdout);
    const m = manifest(sb);
    assert.ok(m.version && m.files.length > 50);
    for (const f of m.files) assert.ok(fs.existsSync(f), `missing ${f}`);
    for (const c of ['qa', 'check', 'ship', 'help', 'pr-code-review', 'verify-code']) {
      assert.ok(fs.existsSync(path.join(sb.claude, 'commands', `${c}.md`)), c);
      assert.ok(fs.existsSync(path.join(sb.cursor, 'commands', `${c}.md`)), c);
    }
    assert.ok(fs.existsSync(path.join(sb.claude, 'agents', 'ui-tester.md')));
    assert.ok(fs.existsSync(path.join(sb.claude, 'agents', 'pr-reviewer.md')));
    const qa = fs.readFileSync(path.join(sb.claude, 'commands', 'qa.md'), 'utf8');
    assert.ok(!qa.includes('<ai-kit>'), 'token not rendered');
    assert.ok(qa.includes(sb.ai.split(path.sep).join('/')), 'installed path missing');
    assert.ok(!/\.cursor\/(scripts|hooks)\//.test(qa), 'repo-relative path left');
  } finally { cleanup(sb); }
});

test('--dry-run writes nothing', () => {
  const sb = sandbox();
  try {
    const r = run(sb, '--dry-run');
    assert.equal(r.status, 0, r.stderr);
    assert.ok(!fs.existsSync(sb.ai));
    assert.ok(!fs.existsSync(path.join(sb.claude, 'commands')));
  } finally { cleanup(sb); }
});

test('an existing user file with the same name is skipped without --force', () => {
  const sb = sandbox();
  try {
    fs.mkdirSync(path.join(sb.claude, 'commands'), { recursive: true });
    const mine = path.join(sb.claude, 'commands', 'ship.md');
    fs.writeFileSync(mine, 'MY OWN');
    assert.equal(run(sb).status, 0);
    assert.equal(fs.readFileSync(mine, 'utf8'), 'MY OWN');
    assert.equal(run(sb, '--force').status, 0);
    assert.notEqual(fs.readFileSync(mine, 'utf8'), 'MY OWN');
  } finally { cleanup(sb); }
});

test('--update refreshes kit-owned files', () => {
  const sb = sandbox();
  try {
    assert.equal(run(sb).status, 0);
    const f = path.join(sb.claude, 'commands', 'qa.md');
    fs.writeFileSync(f, 'stale');
    assert.equal(run(sb, '--update').status, 0);
    assert.notEqual(fs.readFileSync(f, 'utf8'), 'stale');
  } finally { cleanup(sb); }
});

test('--uninstall removes manifest files only', () => {
  const sb = sandbox();
  try {
    assert.equal(run(sb).status, 0);
    const mine = path.join(sb.claude, 'commands', 'my-own.md');
    fs.writeFileSync(mine, 'keep me');
    const r = run(sb, '--uninstall');
    assert.equal(r.status, 0, r.stderr);
    assert.ok(fs.existsSync(mine));
    assert.ok(!fs.existsSync(path.join(sb.claude, 'commands', 'qa.md')));
    assert.ok(!fs.existsSync(path.join(sb.claude, 'agents', 'ui-tester.md')));
  } finally { cleanup(sb); }
});

test('--tool claude leaves Cursor untouched', () => {
  const sb = sandbox();
  try {
    assert.equal(run(sb, '--tool', 'claude').status, 0);
    assert.ok(fs.existsSync(path.join(sb.claude, 'commands', 'qa.md')));
    assert.ok(!fs.existsSync(path.join(sb.cursor, 'commands', 'qa.md')));
  } finally { cleanup(sb); }
});

test('--with-ci copies the workflow into a repo; --with-hooks only prints', () => {
  const sb = sandbox();
  const repo = path.join(sb.root, 'repo');
  fs.mkdirSync(repo, { recursive: true });
  try {
    const r = run(sb, '--with-ci', repo, '--with-hooks');
    assert.equal(r.status, 0, r.stderr + r.stdout);
    assert.ok(fs.existsSync(path.join(repo, '.github', 'workflows')), 'ci not copied');
    assert.ok(!fs.existsSync(path.join(sb.claude, 'settings.json')), 'settings must not be edited');
    assert.match(r.stdout, /not applied/);
  } finally { cleanup(sb); }
});
