#!/usr/bin/env node
/**
 * Golden-file guard: rendered scaffold output for backend DRY packs must stay
 * byte-identical to the pre-refactor baseline (product repos get the same files).
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { planGeneration, renderTemplate } from './generate.mjs';
import { BACKEND_DRY_PACKS, fixtureProfile, isGeneratedPackFile } from './pack-output-fixtures.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCAFFOLD_ROOT = path.dirname(__dirname);
const GOLDEN_PATH = path.join(__dirname, 'pack-output-golden-hashes.json');

function sha256(text) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

function renderedPackHashes(packId) {
  const profile = fixtureProfile(packId);
  const { files, vars } = planGeneration(SCAFFOLD_ROOT, profile);
  const hashes = {};
  for (const [rel, src] of [...files.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    if (!isGeneratedPackFile(rel)) continue;
    const rendered = renderTemplate(fs.readFileSync(src, 'utf8'), vars);
    hashes[rel] = sha256(rendered);
  }
  return hashes;
}

test('backend DRY packs: rendered output matches committed golden hashes', () => {
  const golden = JSON.parse(fs.readFileSync(GOLDEN_PATH, 'utf8'));
  assert.ok(golden.packs, 'pack-output-golden-hashes.json must have packs map');

  for (const packId of BACKEND_DRY_PACKS) {
    const expected = golden.packs[packId];
    assert.ok(expected, `golden missing pack ${packId}`);
    const actual = renderedPackHashes(packId);

    const expectedKeys = Object.keys(expected).sort();
    const actualKeys = Object.keys(actual).sort();
    assert.deepEqual(
      actualKeys,
      expectedKeys,
      `${packId}: file set changed vs golden (add/remove would change product output)`,
    );

    for (const rel of expectedKeys) {
      assert.equal(
        actual[rel],
        expected[rel],
        `${packId}/${rel}: rendered content changed vs golden — product repos would get different output`,
      );
    }
  }
});
