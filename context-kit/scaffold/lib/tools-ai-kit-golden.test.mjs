#!/usr/bin/env node
/**
 * Phase A golden-file guard: tools/ai-kit SoT bytes must not change accidentally,
 * and scaffolded pack merge must still emit those same files (final product output).
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { listPackFiles } from './generate.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCAFFOLD_ROOT = path.dirname(__dirname);
const KIT_ROOT = path.dirname(SCAFFOLD_ROOT);
const TOOLS_DIR = path.join(SCAFFOLD_ROOT, 'template-packs', 'shared', 'tools', 'ai-kit');
const SCRIPTS_DIR = path.join(KIT_ROOT, 'scripts');
const GOLDEN_PATH = path.join(__dirname, 'tools-ai-kit-golden-hashes.json');

/** Every file under shared/tools/ai-kit that scaffold merges into product repos. */
const RUNTIME_SCRIPTS = [
  'README.md',
  'ensure-integration-gitignore.mjs',
  'fetch-bitbucket-pr.mjs',
  'fetch-confluence-page.mjs',
  'fetch-jira-issue.mjs',
  'forward-cli.mjs',
  'integration-lib.mjs',
  'setup-integrations.mjs',
];

function sha256File(filePath) {
  const text = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
  return crypto.createHash('sha256').update(text).digest('hex');
}

test('tools/ai-kit SoT matches committed golden hashes (product output unchanged)', () => {
  const golden = JSON.parse(fs.readFileSync(GOLDEN_PATH, 'utf8'));
  assert.ok(golden.files, 'golden-hashes.json must have files map');

  for (const name of RUNTIME_SCRIPTS) {
    const expected = golden.files[name];
    assert.ok(expected, `golden hash missing for ${name}`);
    const actual = sha256File(path.join(TOOLS_DIR, name));
    assert.equal(
      actual,
      expected,
      `${name} content changed vs Phase A golden — product repos would get different tools/ai-kit output`,
    );
  }
});

test('scaffold pack merge still points at golden tools/ai-kit files', () => {
  // Any pack that includes shared (all of them) must surface the same SoT paths/bytes.
  const files = listPackFiles(SCAFFOLD_ROOT, 'go');
  const golden = JSON.parse(fs.readFileSync(GOLDEN_PATH, 'utf8'));

  for (const name of RUNTIME_SCRIPTS) {
    const rel = `tools/ai-kit/${name}`;
    assert.ok(files.has(rel), `listPackFiles(go) missing ${rel}`);
    const src = files.get(rel);
    assert.equal(path.resolve(src), path.resolve(TOOLS_DIR, name));
    assert.equal(sha256File(src), golden.files[name], `scaffolded ${rel} hash mismatch`);
  }
});

test('context-kit/scripts are thin forwarders/re-exports (no second SoT copy)', () => {
  const cliForwarders = [
    'setup-integrations.mjs',
    'ensure-integration-gitignore.mjs',
    'fetch-jira-issue.mjs',
    'fetch-confluence-page.mjs',
    'fetch-bitbucket-pr.mjs',
  ];

  for (const name of cliForwarders) {
    const p = path.join(SCRIPTS_DIR, name);
    assert.ok(fs.existsSync(p), `missing forwarder ${name}`);
    const body = fs.readFileSync(p, 'utf8');
    assert.match(body, /forwardKitScript/, `${name} must call forwardKitScript`);
    assert.ok(body.length < 800, `${name} looks like a full copy (${body.length} bytes), not a forwarder`);
    // Must not be a duplicate of the SoT implementation.
    assert.notEqual(sha256File(p), sha256File(path.join(TOOLS_DIR, name)));
  }

  const lib = path.join(SCRIPTS_DIR, 'integration-lib.mjs');
  const libBody = fs.readFileSync(lib, 'utf8');
  assert.match(libBody, /export \* from /, 'integration-lib.mjs must re-export SoT');
  assert.ok(libBody.length < 500, 'integration-lib.mjs must stay a thin re-export');
});

test('tools/ai-kit directory has no extra scaffolded files beyond golden set', () => {
  const onDisk = fs
    .readdirSync(TOOLS_DIR)
    .filter((n) => !n.startsWith('.'))
    .sort();
  assert.deepEqual(
    onDisk,
    [...RUNTIME_SCRIPTS].sort(),
    'Unexpected file in tools/ai-kit would change scaffold product output — add to golden or move out of shared/',
  );
});

test('context-kit/scripts CLI forwarder --help reaches SoT (setup-integrations)', async () => {
  const { spawnSync } = await import('node:child_process');
  const r = spawnSync(
    process.execPath,
    [path.join(SCRIPTS_DIR, 'setup-integrations.mjs'), '--help'],
    { encoding: 'utf8', cwd: KIT_ROOT },
  );
  assert.equal(r.status, 0, `forwarder --help failed: ${r.stderr || r.stdout}`);
  assert.match(r.stdout + r.stderr, /setup-integrations|Usage|interactive|--verify/i);
});
