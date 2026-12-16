import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  applyKeyMapToRegistry,
  extractFeIds,
  parseKeyMapFromFillScript,
  parseRegistryTs,
  validateRegistryAgainstFe,
  walkCodeFiles,
} from '../scripts/lib/post-id-heal.mjs';
import { postIdHealConfig, parseArgs, runProfile } from '../scripts/run-qa-post-ids.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aikit-postids-'));

test('parseRegistryTs reads export block', () => {
  const src = `export const numbersTestIds = {
  foo: 'bar',
  empty: '',
} as const;`;
  assert.deepEqual(parseRegistryTs(src, 'numbersTestIds'), { foo: 'bar', empty: '' });
});

test('parseKeyMapFromFillScript', () => {
  const m = parseKeyMapFromFillScript(`const map = {\n  a: 'id-a',\n  b: '',\n};\n`);
  assert.deepEqual(m, { a: 'id-a', b: '' });
});

test('applyKeyMapToRegistry updates values only', () => {
  const src = `export const numbersTestIds = {
  kept: 'old',
  touch: '',
} as const;\n`;
  const r = applyKeyMapToRegistry(src, 'numbersTestIds', { touch: 'new-id' });
  assert.ok(r.ok);
  assert.match(r.text, /touch: 'new-id'/);
  assert.match(r.text, /kept: 'old'/);
  assert.equal(r.filled, 1);
});

test('extractFeIds from a tiny FE tree', () => {
  const fe = path.join(tmp, 'fe');
  fs.mkdirSync(path.join(fe, 'Numbers'), { recursive: true });
  fs.writeFileSync(
    path.join(fe, 'Numbers', 'X.jsx'),
    `<div id="btn-num-list-add" />\nnumberAutomationId('q', 'tag', 'list');\n`,
  );
  const scan = extractFeIds([path.join(fe, 'Numbers')]);
  assert.ok(scan.staticIds.includes('btn-num-list-add'));
  assert.ok(scan.autoPrefixes.some((p) => p.includes('q-num-tag-list')));
});

test('runProfile preview without apply', () => {
  const repo = path.join(tmp, 'repo');
  const fe = path.join(tmp, 'fe2');
  fs.mkdirSync(path.join(fe, 'pages'), { recursive: true });
  fs.writeFileSync(path.join(fe, 'pages', 'A.tsx'), `<input id="inp-test" />`);
  fs.mkdirSync(path.join(repo, 'elements/postmodernization/numbers'), { recursive: true });
  fs.writeFileSync(
    path.join(repo, 'elements/postmodernization/numbers/numbers.ts'),
    `export const numbersTestIds = { field: 'inp-test', gap: '' } as const;\n`,
  );
  fs.mkdirSync(path.join(repo, 'scripts'), { recursive: true });
  fs.writeFileSync(
    path.join(repo, 'scripts', '_fill-numbers-post-ids.mjs'),
    `const map = { gap: 'inp-missing' };\n`,
  );
  const r = runProfile(
    repo,
    {
      name: 'numbers',
      feRoots: [path.join(fe, 'pages')],
      registryFile: 'elements/postmodernization/numbers/numbers.ts',
      registryExport: 'numbersTestIds',
      keyMapFile: 'scripts/_fill-numbers-post-ids.mjs',
    },
    { frontendRoot: fe },
    { apply: false, verify: false },
  );
  assert.equal(r.validate.ok.length, 1);
  assert.ok(r.validate.empty.includes('gap'));
});

test('postIdHealConfig uses generic default when project has no postIdHeal', () => {
  const cfg = postIdHealConfig({ postIdHeal: null, source: 'default' });
  assert.ok(cfg.profiles.length >= 1);
  assert.equal(cfg.profiles[0].name, 'numbers');
});

test('parseArgs', () => {
  const o = parseArgs(['node', 'x', '--apply', '--grep', 'TC-1', '--profile', 'numbers']);
  assert.ok(o.apply);
  assert.equal(o.grep, 'TC-1');
  assert.equal(o.profile, 'numbers');
});
