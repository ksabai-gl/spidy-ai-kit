#!/usr/bin/env node
/**
 * ai-context-kit scaffold — detect repo stack and generate AI context (dev + QA).
 *
 * Usage:
 *   node scaffold-ai-context.mjs --repo C:\ICIMS\my-repo              # dry-run (default)
 *   node scaffold-ai-context.mjs --repo C:\ICIMS\my-repo --apply
 *   node scaffold-ai-context.mjs --repo C:\ICIMS\my-repo --apply --force
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { detectProfile, enrichProfileWithPack } from './lib/detect-profile.mjs';
import {
  formatProfileYaml,
  planGeneration,
} from './lib/generate.mjs';
import { applyGeneration } from './lib/apply.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCAFFOLD_ROOT = __dirname;

function parseArgs(argv) {
  const opts = { repo: null, apply: false, force: false, json: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--apply') opts.apply = true;
    else if (a === '--force') opts.force = true;
    else if (a === '--json') opts.json = true;
    else if (a === '--repo' || a === '-r') opts.repo = argv[++i];
    else if (a === '--help' || a === '-h') opts.help = true;
  }
  return opts;
}

function printHelp() {
  console.log(`
ai-context-kit scaffold

  Detect stack (Vitest/Mocha/Jest, Playwright/Cypress/Selenium, DC vs SPA)
  and generate AI context files for dev + QA validation.

Options:
  --repo, -r <path>   Target repo root (required)
  --apply             Write files (default: dry-run plan only)
  --force             Overwrite existing files when using --apply
  --json              Print profile as JSON
  --help, -h

Examples:
  node scaffold-ai-context.mjs --repo C:\\ICIMS\\my-dc
  node scaffold-ai-context.mjs --repo C:\\ICIMS\\my-spa --apply

Kit location: ai-context-kit/context-kit/scaffold/
After apply: review AGENTS.md [CONFIRM] items + run checklist-new-repo.md
`);
}

const opts = parseArgs(process.argv);
if (opts.help || !opts.repo) {
  printHelp();
  process.exit(opts.help ? 0 : 1);
}

let profile;
try {
  profile = enrichProfileWithPack(detectProfile(opts.repo));
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}

if (opts.json) {
  console.log(JSON.stringify(profile, null, 2));
  process.exit(0);
}

console.log(formatProfileYaml(profile));
console.log('');

const { packId, plan, vars, files } = planGeneration(SCAFFOLD_ROOT, profile);
console.log(`Template pack: ${packId}`);
console.log(`Files to generate (${[...files.keys()].filter((f) => !f.endsWith('.pack.md')).length}):`);
for (const target of files.keys()) {
  if (target.endsWith('.pack.md')) continue;
  console.log(`  - ${target}`);
}

if (!opts.apply) {
  console.log('\nDry-run only. Re-run with --apply to write files.');
  console.log('Then: review AGENTS.md, fill [CONFIRM], paste bootstrap prompt in Cursor.');
  process.exit(0);
}

const result = applyGeneration(SCAFFOLD_ROOT, profile, { force: opts.force });
console.log('\nApplied.');
console.log(`Created/updated (${result.created.length}):`);
result.created.forEach((f) => console.log(`  + ${f}`));
if (result.skipped.length) {
  console.log(`Skipped (${result.skipped.length}) — use --force to overwrite:`);
  result.skipped.forEach((f) => console.log(`  ~ ${f}`));
}
console.log(`\nReport: ${path.join(profile.repoPath, '.scaffold-ai-context', 'report.md')}`);
