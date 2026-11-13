import assert from 'node:assert/strict';
import test from 'node:test';
import {
  IGNORE_BLOCK,
  MARKER_START,
  mergeIgnoreBlock,
} from '../template-packs/shared/tools/ai-kit/ensure-integration-gitignore.mjs';

test('mergeIgnoreBlock appends once', () => {
  const a = mergeIgnoreBlock('');
  assert.equal(a.changed, true);
  assert.match(a.content, new RegExp(MARKER_START.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  const b = mergeIgnoreBlock(a.content);
  assert.equal(b.changed, false);
});

test('IGNORE_BLOCK lists integrations.env', () => {
  assert.match(IGNORE_BLOCK, /integrations\.env/);
});
