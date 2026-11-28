import assert from 'node:assert/strict';
import test from 'node:test';
import { checkSizeBudget } from './validate-kit.mjs';

test('size budget warns on files the model reads every turn, never fails', () => {
  const files = new Map([
    ['AGENTS.md', 'a'],
    ['.cursor/commands/qa.md', 'b'],
    ['.cursor/agents/coder.md', 'c'],
    ['docs/testing/qa-scripts.md', 'd'],
  ]);
  const sizes = { a: 12_000, b: 7_000, c: 6_500, d: 50_000 };
  const warnings = checkSizeBudget('shared', files, (src) => sizes[src]);
  assert.equal(warnings.length, 2);
  assert.match(warnings[0], /AGENTS\.md: 12\.0 KB > 10 KB/);
  assert.match(warnings[1], /coder\.md: 6\.5 KB > 6 KB/);
});
