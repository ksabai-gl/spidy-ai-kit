import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { detectProfile, enrichProfileWithPack, stackDecision } from './detect-profile.mjs';

export const BACKEND_PACKS = new Set([
  'java-junit',
  'node-service',
  'node-library',
  'python',
  'python-pytest',
  'dotnet',
  'go',
  'php',
]);

/** Packs that are the shared frontend files, with no extra runner pack. */
export const SHARED_ONLY_PACKS = new Set(['generic-frontend', 'spa-vitest-only']);

const PACK_BUILDS = {
  'java-junit': ['maven', 'gradle'],
  python: ['python'],
  'python-pytest': ['python'],
  php: ['php'],
  dotnet: ['dotnet'],
  go: ['go'],
  'node-service': ['node'],
  'node-library': ['node'],
  'dc-vitest': ['node'],
  'spa-vitest-playwright': ['node'],
  'spa-vitest-cypress': ['node'],
  'spa-vitest-selenium': ['node'],
  'generic-frontend': ['node'],
  'spa-vitest-only': ['node'],
  'qa-automation': ['node'],
  'static-make-docker': ['make-docker'],
};

export function packExists(scaffoldRoot, packId) {
  if (SHARED_ONLY_PACKS.has(packId)) return true;
  return fs.existsSync(path.join(scaffoldRoot, 'template-packs', packId));
}

export function describeStack(profile) {
  const pack = profile.templatePack;
  const backend = BACKEND_PACKS.has(pack);
  let stack = profile.buildSystem;
  if (profile.buildSystem === 'maven' || profile.buildSystem === 'gradle') {
    stack = `Java (${profile.buildSystem})`;
  } else if (profile.buildSystem === 'node') {
    stack = backend ? (profile.repoType === 'node-library' ? 'Node library' : 'Node API')
      : profile.templatePack === 'qa-automation' ? `QA automation (${profile.testing?.e2e || 'tests'})` : 'frontend';
  } else if (profile.buildSystem === 'python') {
    stack = profile.stack?.databricksBundle || profile.stack?.pyspark || profile.stack?.databricks
      ? 'Python (Databricks)'
      : 'Python';
  }
  else if (profile.buildSystem === 'php') stack = 'PHP';
  else if (profile.buildSystem === 'dotnet') stack = '.NET';
  else if (profile.buildSystem === 'go') stack = 'Go';
  else if (profile.buildSystem === 'make-docker') stack = 'static HTML/JS';
  return {
    side: backend ? 'backend' : profile.buildSystem === 'make-docker' ? 'static' : pack === 'qa-automation' ? 'qa' : 'frontend',
    stack,
    pack,
  };
}

function applyChoice(profile, choice) {
  if (choice.buildSystem && choice.pack == null) return profile;
  if (choice.repoType) profile.repoType = choice.repoType;
  if (choice.pack) profile.templatePack = choice.pack;
  if (BACKEND_PACKS.has(profile.templatePack)) profile.suggestedSkills = [];
  return profile;
}

/**
 * Ask on a real terminal. `ask` is injectable for tests.
 * Returns the profile to write, or null when the user stops.
 */
export async function confirmStack(repo, scaffoldRoot, opts, ask) {
  let profile = enrichProfileWithPack(detectProfile(repo, {
    profile: opts.profile === 'static-make-docker' ? opts.profile : undefined,
    buildSystem: opts.buildSystem,
  }));

  if (opts.profile) {
    const builds = PACK_BUILDS[opts.profile];
    if (!builds) {
      throw new Error(`Unknown pack "${opts.profile}". Nothing written.`);
    }
    if (!packExists(scaffoldRoot, opts.profile)) {
      throw new Error(`Pack "${opts.profile}" has no files. Nothing written.`);
    }
    const have = (profile.buildSystemsPresent || []).filter((id) => builds.includes(id));
    if (!have.length && opts.profile !== 'static-make-docker') {
      throw new Error(
        `Detected ${profile.buildSystem}, and this repo has no ${builds.join(' or ')} manifest. ` +
        `Refusing --profile ${opts.profile}. Nothing written.`,
      );
    }
    if (!builds.includes(profile.buildSystem)) {
      profile = enrichProfileWithPack(detectProfile(repo, { buildSystem: have[0] }));
    }
    profile.templatePack = opts.profile;
    if (BACKEND_PACKS.has(opts.profile)) {
      profile.suggestedSkills = [];
      if (opts.profile === 'node-service') profile.repoType = 'node-service';
      if (opts.profile === 'node-library') profile.repoType = 'node-library';
    }
    if (opts.profile === 'qa-automation') {
      profile.repoType = 'qa-automation';
      profile.suggestedSkills = [];
    }
    return { profile, pending: false };
  }

  const present = (profile.buildSystemsPresent || []).filter((id) => id !== 'make-docker');
  let ignoreOtherManifests = false;
  if (present.length > 1 && !opts.yes) {
    const decision = stackDecision(profile);
    if (!opts.apply) {
      printChoices(decision);
      console.log('Dry-run. Nothing written. Re-run with --apply to answer, or pass --profile <pack>.');
      return { profile, pending: true };
    }
    const choice = await askChoice(decision, opts, ask);
    if (!choice) return { profile: null, pending: true };
    profile = enrichProfileWithPack(detectProfile(repo, { buildSystem: choice.buildSystem }));
    ignoreOtherManifests = true;
    if (choice.pack) applyChoice(profile, choice);
  }

  const decision = stackDecision(profile, { ignoreOtherManifests: ignoreOtherManifests || opts.yes });
  if (!decision.confident && !opts.yes) {
    if (!opts.apply) {
      printChoices(decision);
      console.log('Dry-run. Nothing written. Re-run with --apply to answer, or pass --profile <pack>.');
      return { profile, pending: true };
    }
    const choice = await askChoice(decision, opts, ask);
    if (!choice) return { profile: null, pending: true };
    applyChoice(profile, choice);
  }

  if (BACKEND_PACKS.has(profile.templatePack)) profile.suggestedSkills = [];
  if (!packExists(scaffoldRoot, profile.templatePack) && !SHARED_ONLY_PACKS.has(profile.templatePack)) {
    throw new Error(`Pack "${profile.templatePack}" has no files. Nothing written.`);
  }
  return { profile, pending: false };
}

function printChoices(decision) {
  const lines = [
    '',
    decision.reasons.join(' '),
    'Files are written for one stack only. Nothing is installed (no npm, Maven, pip, or test tools).',
    '',
  ];
  decision.choices.forEach((choice, i) => {
    const pack = choice.pack || 'confirmed from that manifest';
    lines.push(`  ${i + 1}  ${choice.label}  →  ${pack}`);
  });
  lines.push('  0  Stop. Write nothing.');
  console.log(lines.join('\n'));
}

async function askChoice(decision, opts, ask) {
  printChoices(decision);
  const interactive = opts.interactive ?? Boolean(process.stdin.isTTY);
  if (!interactive) {
    throw new Error('No terminal to ask. Re-run in a terminal, or pass --profile <pack> or --yes. Nothing written.');
  }
  const answer = (await ask('Choice: ')).trim();
  if (answer === '0' || answer === '') return null;
  const index = Number(answer) - 1;
  if (!Number.isInteger(index) || !decision.choices[index]) {
    throw new Error('Not a listed choice. Nothing written.');
  }
  return decision.choices[index];
}

export function promptOnTerminal(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return rl.question(question).finally(() => rl.close());
}
