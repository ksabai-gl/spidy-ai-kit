#!/usr/bin/env node
/**
 * Self-validation for the ai-kit template packs. Read-only — never touches a target repo.
 *
 * Checks, per template pack (shared + pack merged, pack-exclude applied):
 *   1. Every {{VAR}} used in a template is registered in buildTemplateVars() — no leftover placeholders.
 *   2. JSON template files parse after rendering.
 *   3. .cursor/commands, .claude/commands, and .github/prompts carry the same command set (by basename),
 *      so no tool silently loses an override to a filename mismatch.
 *   4. Every generated skill has all 3 tool files (.claude/skills, .cursor/rules, .github/instructions).
 *
 * Usage:
 *   node lib/validate-kit.mjs        # exits 1 on any failure
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  listPackFiles,
  listSkillFiles,
  renderTemplate,
  buildPackTemplateVars,
  readPackMeta,
  KNOWN_SKILLS,
} from './generate.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCAFFOLD_ROOT = path.dirname(__dirname);
const PACKS_ROOT = path.join(SCAFFOLD_ROOT, 'template-packs');

const PLACEHOLDER_RE = /\{\{[A-Z0-9_]+\}\}/g;
const GENERATED_ONLY = (rel) => !(rel.endsWith('.pack.md') || rel === 'README.pack.md');

/** One synthetic profile per pack family — enough fields for buildTemplateVars() to render fully. */
function syntheticProfile(packId) {
  const isJvm = packId === 'java-junit';
  const isStatic = packId === 'static-make-docker';
  const e2eByPack = {
    'spa-vitest-playwright': 'playwright',
    'spa-vitest-cypress': 'cypress',
    'spa-vitest-selenium': 'selenium',
  };

  return {
    repoName: 'sample-repo',
    repoType: isJvm ? 'Backend microservice' : isStatic ? 'Static admin tool' : 'SPA',
    referenceRepo: 'reference-repo',
    prBase: 'develop',
    git: { bitbucketHost: 'https://bitbucket.example.com', bitbucketProject: 'PROJ', bitbucketRepo: 'sample-repo' },
    packageManager: isJvm || isStatic ? 'none (no npm/yarn)' : 'yarn',
    buildSystem: isJvm ? 'maven' : isStatic ? 'make-docker' : 'node',
    manifestFile: isJvm ? 'pom.xml' : isStatic ? 'Makefile' : 'package.json',
    language: isJvm ? 'java' : 'typescript',
    stack: {
      java: isJvm ? '17' : null,
      react: !isJvm && !isStatic ? '18' : null,
      springBoot: isJvm,
      tanstackRouter: !isJvm && !isStatic,
      bundleTool: isStatic ? 'closure-compiler' : null,
      webServer: isStatic ? 'nginx' : null,
    },
    modules: isJvm ? ['service-api'] : [],
    testing: {
      unit: isJvm ? 'junit5' : 'vitest',
      integration: isJvm ? 'testcontainers' : 'none',
      e2e: isJvm || isStatic ? 'none' : (e2eByPack[packId] || 'none'),
    },
    scripts: isJvm || isStatic ? [] : ['lint', 'test', 'build'],
    qualityGate: { formatScript: 'format', hasSonar: true, lintTool: 'spotless' },
    suggestedSkills: isJvm || isStatic ? [] : KNOWN_SKILLS,
    srcTopLevel: isJvm || isStatic ? [] : ['src/components', 'src/hooks'],
    confirm: [],
    existingContext: { agentsMd: false },
    commands: {
      lint: isJvm ? 'mvn spotless:check' : undefined,
      unit: isJvm ? 'mvn test' : undefined,
      integration: isJvm ? 'mvn verify' : undefined,
      build: isJvm ? 'mvn package' : isStatic ? 'docker build -t sample .' : undefined,
      bundle: isStatic ? 'make bundle' : undefined,
      bundleAlt: isStatic ? 'node build.js' : undefined,
      dockerUp: isStatic ? 'docker-compose up -d' : undefined,
      dockerDown: isStatic ? 'docker-compose down' : undefined,
    },
    templatePack: packId,
  };
}

function listPacks() {
  return fs.readdirSync(PACKS_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== 'shared')
    .map((d) => d.name)
    .sort();
}

function checkPlaceholders(packId, files, vars) {
  const failures = [];
  for (const [relTarget, srcPath] of files.entries()) {
    if (!GENERATED_ONLY(relTarget)) continue;
    const raw = fs.readFileSync(srcPath, 'utf8');
    const rendered = renderTemplate(raw, vars);
    const leftover = rendered.match(PLACEHOLDER_RE);
    if (leftover) {
      failures.push(`${packId}/${relTarget}: unresolved ${[...new Set(leftover)].join(', ')}`);
    }
    if (relTarget.endsWith('.json') || relTarget.endsWith('.json.template')) {
      try {
        JSON.parse(rendered);
      } catch (err) {
        failures.push(`${packId}/${relTarget}: invalid JSON after render (${err.message})`);
      }
    }
  }
  return failures;
}

function commandBasename(relTarget, toolDir) {
  const name = path.basename(relTarget);
  if (toolDir === '.github/prompts') return name.replace(/\.prompt\.md$/, '');
  return name.replace(/\.md$/, '');
}

function checkMirroredCommands(packId, files) {
  const dirs = {
    '.cursor/commands': new Set(),
    '.claude/commands': new Set(),
    '.github/prompts': new Set(),
  };
  for (const relTarget of files.keys()) {
    if (!GENERATED_ONLY(relTarget)) continue;
    const norm = relTarget.replace(/\\/g, '/');
    for (const dir of Object.keys(dirs)) {
      if (norm.startsWith(`${dir}/`)) {
        dirs[dir].add(commandBasename(norm, dir));
      }
    }
  }

  const [cursor, claude, copilot] = Object.values(dirs);
  const all = new Set([...cursor, ...claude, ...copilot]);
  const failures = [];
  for (const name of all) {
    const missing = Object.entries(dirs)
      .filter(([, set]) => !set.has(name))
      .map(([dir]) => dir);
    if (missing.length) {
      failures.push(`${packId}: command "${name}" missing from ${missing.join(', ')}`);
    }
  }
  return failures;
}

function checkMirroredSkills(packId, files) {
  const bySkill = {};
  for (const relTarget of files.keys()) {
    const norm = relTarget.replace(/\\/g, '/');
    let m;
    if ((m = norm.match(/^\.claude\/skills\/([^/]+)\/SKILL\.md$/))) {
      (bySkill[m[1]] ??= {}).claude = true;
    } else if ((m = norm.match(/^\.cursor\/rules\/([^/]+)\.mdc$/))) {
      (bySkill[m[1]] ??= {}).cursor = true;
    } else if ((m = norm.match(/^\.github\/instructions\/([^/]+)\.instructions\.md$/))) {
      (bySkill[m[1]] ??= {}).copilot = true;
    }
  }
  const failures = [];
  for (const [id, has] of Object.entries(bySkill)) {
    // Shared Copilot instruction files (e.g. components.instructions.md) are not skills.
    // Only enforce the Cursor/Claude/Copilot trio when a real skill folder or Cursor rule is present.
    if (!has.claude && !has.cursor) continue;
    const missing = ['claude', 'cursor', 'copilot'].filter((k) => !has[k]);
    if (missing.length) failures.push(`${packId}: skill "${id}" missing from ${missing.join(', ')}`);
  }
  return failures;
}

function main() {
  const packs = listPacks();
  const allFailures = [];
  const summary = [];

  for (const packId of packs) {
    const profile = syntheticProfile(packId);
    const meta = readPackMeta(SCAFFOLD_ROOT, packId);
    if (meta?.fragments) {
      const fragRoot = path.join(SCAFFOLD_ROOT, 'fragments', meta.fragments);
      if (!fs.existsSync(fragRoot)) {
        allFailures.push(`${packId}: pack-meta fragments "${meta.fragments}" missing at ${fragRoot}`);
        summary.push({ packId, fileCount: 0, failures: 1 });
        continue;
      }
    }

    const vars = buildPackTemplateVars(SCAFFOLD_ROOT, profile);
    const files = listPackFiles(SCAFFOLD_ROOT, packId);
    for (const [target, src] of listSkillFiles(SCAFFOLD_ROOT, profile.suggestedSkills)) {
      files.set(target, src);
    }

    const placeholderFailures = checkPlaceholders(packId, files, vars);
    const mirrorFailures = checkMirroredCommands(packId, files);
    const skillFailures = checkMirroredSkills(packId, files);
    const failures = [...placeholderFailures, ...mirrorFailures, ...skillFailures];

    summary.push({ packId, fileCount: [...files.keys()].filter(GENERATED_ONLY).length, failures: failures.length });
    allFailures.push(...failures);
  }

  console.log('# ai-kit validate\n');
  console.log('| Pack | Files | Failures |');
  console.log('|---|---|---|');
  for (const row of summary) {
    console.log(`| ${row.packId} | ${row.fileCount} | ${row.failures} |`);
  }

  if (allFailures.length) {
    console.log('\n## Failures\n');
    for (const f of allFailures) console.log(`- ${f}`);
    console.error(`\n${allFailures.length} failure(s).`);
    process.exit(1);
  }

  console.log('\nAll packs valid: no unresolved placeholders, no invalid JSON, commands mirrored across Cursor/Claude/Copilot.');
  process.exit(0);
}

main();
