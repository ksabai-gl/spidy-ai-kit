#!/usr/bin/env node
/**
 * Golden-file guard: rendered scaffold output for backend DRY packs must stay
 * byte-identical to the pre-refactor baseline (product repos get the same files).
 *
 * Refresh after an intentional emit change:
 *   npm run golden:update
 *   # or: node lib/pack-output-golden.test.mjs --update-golden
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
const UPDATE_GOLDEN =
  process.env.UPDATE_GOLDEN === '1' || process.argv.includes('--update-golden');

function sha256(text) {
  return crypto.createHash('sha256').update(String(text).replace(/\r\n/g, '\n')).digest('hex');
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

function writeGolden() {
  let version = 1;
  if (fs.existsSync(GOLDEN_PATH)) {
    try {
      const prev = JSON.parse(fs.readFileSync(GOLDEN_PATH, 'utf8'));
      if (typeof prev.version === 'number') version = prev.version;
    } catch {
      /* rewrite from scratch */
    }
  }
  const packs = {};
  for (const packId of BACKEND_DRY_PACKS) {
    packs[packId] = renderedPackHashes(packId);
  }
  const payload = {
    version,
    _comment:
      'SHA-256 of rendered scaffold output for backend DRY packs. Update with: npm run golden:update',
    packs,
  };
  fs.writeFileSync(GOLDEN_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  return packs;
}

// npm script path (all shells): node lib/pack-output-golden.test.mjs --update-golden
if (process.argv.includes('--update-golden')) {
  writeGolden();
  console.log(`Updated ${GOLDEN_PATH}`);
  process.exit(0);
}

test('backend DRY packs: rendered output matches committed golden hashes', async (t) => {
  if (UPDATE_GOLDEN) {
    writeGolden();
    t.diagnostic(`Updated ${GOLDEN_PATH}`);
    return;
  }

  const golden = JSON.parse(fs.readFileSync(GOLDEN_PATH, 'utf8'));
  assert.ok(golden.packs, 'pack-output-golden-hashes.json must have packs map');

  for (const packId of BACKEND_DRY_PACKS) {
    await t.test(packId, () => {
      const expected = golden.packs[packId];
      assert.ok(expected, `golden missing pack ${packId}`);
      const actual = renderedPackHashes(packId);

      const expectedKeys = Object.keys(expected).sort();
      const actualKeys = Object.keys(actual).sort();
      const missing = expectedKeys.filter((k) => !actualKeys.includes(k));
      const extra = actualKeys.filter((k) => !expectedKeys.includes(k));
      const mismatches = [];
      if (missing.length || extra.length) {
        mismatches.push(
          `file set changed (missing: ${missing.join(', ') || '—'}; extra: ${extra.join(', ') || '—'})`,
        );
      }
      for (const rel of expectedKeys) {
        if (!(rel in actual)) continue;
        if (actual[rel] !== expected[rel]) {
          mismatches.push(`${rel}: rendered content changed vs golden`);
        }
      }
      assert.equal(
        mismatches.length,
        0,
        `${packId}: ${mismatches.join('; ')} — run \`npm run golden:update\` if the emit change is intentional`,
      );
    });
  }
});
