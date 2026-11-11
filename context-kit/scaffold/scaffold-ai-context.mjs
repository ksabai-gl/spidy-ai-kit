#!/usr/bin/env node
/**
 * ai-kit scaffold — detect repo stack and generate AI context (dev + QA).
 *
 * Usage:
 *   node scaffold-ai-context.mjs --repo C:\ICIMS\my-repo
 *   node scaffold-ai-context.mjs --repo C:\ICIMS\my-repo --apply
 *   node scaffold-ai-context.mjs --repo C:\ICIMS\my-repo --apply --force --confirm-overwrite
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  formatProfileYaml,
  planGeneration,
} from './lib/generate.mjs';
import { applyGeneration } from './lib/apply.mjs';
import { confirmStack, describeStack, promptOnTerminal, SHARED_ONLY_PACKS, BACKEND_PACKS } from './lib/confirm-stack.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCAFFOLD_ROOT = __dirname;

function parseArgs(argv) {
  const opts = {
    repo: null,
    profile: null,
    apply: false,
    force: false,
    confirmOverwrite: false,
    overwriteAgents: false,
    json: false,
    yes: false,
    buildSystem: null,
    base: null,
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--apply') opts.apply = true;
    else if (a === '--force') opts.force = true;
    else if (a === '--confirm-overwrite') opts.confirmOverwrite = true;
    else if (a === '--overwrite-agents') opts.overwriteAgents = true;
    else if (a === '--json') opts.json = true;
    else if (a === '--yes' || a === '-y') opts.yes = true;
    else if (a === '--repo' || a === '-r') opts.repo = argv[++i];
    else if (a === '--profile' || a === '-p') opts.profile = argv[++i];
    else if (a === '--build-system') opts.buildSystem = argv[++i];
    else if (a === '--base') opts.base = argv[++i];
    else if (a === '--help' || a === '-h') opts.help = true;
  }
  return opts;
}

function printHelp() {
  console.log(`
ai-kit scaffold

  Detect the build system and stack, then generate AI context files for dev
  + QA validation.

  Frontend  package.json + React     — shared UI files, plus Playwright/Cypress/Selenium only when that runner is present
  Backend   pom.xml / Gradle          — java-junit only (no React instruction files)
            go.mod                    — go
            *.csproj / *.sln          — dotnet
            databricks.yml / requirements.txt / setup.py / pyproject.toml — python-pytest (Databricks Asset Bundle / PySpark)
            composer.json                 — php
            package.json + server framework, no React — node-service
  Static    Makefile + Docker         — static-make-docker

  A mixed repo (two manifests, or React and an API in one package.json) asks in the terminal
  before anything is written. The script copies context files only. It does not install packages.

Options:
  --repo, -r <path>      Target repo root (required)
  --profile, -p <id>     Use this pack. Refused when the repo has no matching manifest.
  --build-system <id>    maven | gradle | node | python | dotnet | go | php | make-docker
  --base <branch>        PR base, set once here. Also read from .ai-kit.json "prBase"
  --yes, -y              Accept the detected stack without asking (clear repos never ask)
  --apply                Write missing files only (default: dry-run plan)
  --force                Allow replacing existing scaffold files (not AGENTS.md)
  --confirm-overwrite    Required with --force (second human yes)
  --overwrite-agents     Also replace AGENTS.md / CLAUDE.md / copilot-instructions
                         (requires --force --confirm-overwrite). Do not use on
                         a rich AGENTS.md (job-dc, prime).
  --json                 Print profile as JSON
  --help, -h

Examples:
  node scaffold-ai-context.mjs --repo C:\\ICIMS\\apply-admin
  node scaffold-ai-context.mjs --repo C:\\ICIMS\\apply-admin --apply
  node scaffold-ai-context.mjs --repo C:\\ICIMS\\my-spa --apply --force --confirm-overwrite

Kit location: ai-kit/context-kit/scaffold/
After apply: review AGENTS.md [CONFIRM] items + run checklist-new-repo.md
`);
}

const opts = parseArgs(process.argv);
if (opts.help || !opts.repo) {
  printHelp();
  process.exit(opts.help ? 0 : 1);
}

let profile;
let pending = false;
try {
  const confirmed = await confirmStack(opts.repo, SCAFFOLD_ROOT, opts, promptOnTerminal);
  profile = confirmed.profile;
  pending = confirmed.pending;
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}

if (!profile) {
  console.log('Nothing written.');
  process.exit(0);
}

if (opts.base) profile.prBase = opts.base;

const identity = describeStack(profile);
if (pending) console.log('Not confirmed. The list below is only the detected default.');
console.log(`Side: ${identity.side}`);
console.log(`Stack: ${identity.stack}`);
console.log(`Pack: ${identity.pack}`);
if (BACKEND_PACKS.has(identity.pack)) {
  console.log('Writes this backend pack only. React, Storybook, MSW, and component instruction files are not included.');
} else if (SHARED_ONLY_PACKS.has(identity.pack)) {
  console.log('Writes the shared frontend files only. No Playwright, Cypress, or Selenium pack.');
} else {
  console.log('Writes this pack only. Other stacks are not copied.');
}
console.log('Does not install npm, Maven, pip, Go, or test tools.');
console.log('');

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

if (!opts.apply || pending) {
  console.log('\nDry-run only. Nothing written.');
  if (pending) console.log('Answer the stack question with --apply, or pass --profile <pack>.');
  else console.log('Re-run with --apply to write the files listed above.');
  console.log('Refresh commands without wiping AGENTS.md: --apply --force --confirm-overwrite');
  process.exit(0);
}

if (opts.confirmOverwrite && !opts.force) {
  console.error('Error: --confirm-overwrite is only valid with --force.');
  process.exit(1);
}
if (opts.force && !opts.confirmOverwrite) {
  console.error('Error: --force requires --confirm-overwrite (second yes).');
  console.error('AGENTS.md is still kept unless you also pass --overwrite-agents.');
  process.exit(1);
}
if (opts.overwriteAgents && (!opts.force || !opts.confirmOverwrite)) {
  console.error('Error: --overwrite-agents requires --force --confirm-overwrite.');
  console.error('Do not use --overwrite-agents on a rich AGENTS.md (job-dc / prime).');
  process.exit(1);
}

const result = applyGeneration(SCAFFOLD_ROOT, profile, {
  force: opts.force,
  overwriteAgents: opts.overwriteAgents,
});
console.log('\nApplied.');
console.log(`Created/updated (${result.created.length}):`);
result.created.forEach((f) => console.log(`  + ${f}`));
if (result.overwritten?.length) {
  console.log(`Overwritten (${result.overwritten.length}):`);
  result.overwritten.forEach((f) => console.log(`  ! ${f}`));
}
if (result.skipped.length) {
  console.log(`Skipped existing (${result.skipped.length}) — add --force --confirm-overwrite to replace:`);
  result.skipped.forEach((f) => console.log(`  ~ ${f}`));
}
if (result.protectedSkipped?.length) {
  console.log(`Protected, not overwritten (${result.protectedSkipped.length}) — needs --overwrite-agents:`);
  result.protectedSkipped.forEach((f) => console.log(`  * ${f}`));
}
console.log(`\nReport: ${path.join(profile.repoPath, '.scaffold-ai-context', 'report.md')}`);
if (opts.apply) {
  console.log('\nIntegrations are not run by this script. To set them up yourself:');
  console.log(`  cd ${profile.repoPath}`);
  console.log('  node tools/ai-kit/setup-integrations.mjs --all --interactive --verify');
}
