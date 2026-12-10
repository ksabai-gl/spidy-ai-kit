import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { lastRunDir } from '../scripts/lib/last-run.mjs';

test('kit results in a repo never show up in git status', () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'aikit-lastrun-'));
  spawnSync('git', ['init', '-q'], { cwd: repo });
  const dir = lastRunDir(repo);
  fs.writeFileSync(path.join(dir, 'qa-locators.json'), '{}\n');
  assert.equal(fs.readFileSync(path.join(dir, '.gitignore'), 'utf8').trim().split('\n').pop(), '*');
  const st = spawnSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: repo, encoding: 'utf8' });
  assert.equal(st.stdout.trim(), '', 'nothing untracked');
  assert.equal(lastRunDir(repo), dir, 'a second call changes nothing');
});
