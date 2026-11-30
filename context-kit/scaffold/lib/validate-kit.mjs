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
  KNOWN_SKILLS,
} from './generate.mjs';
import {
  BACKEND_DRY_PACKS,
  fixtureProfile,
  isGeneratedPackFile,
} from './pack-output-fixtures.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCAFFOLD_ROOT = path.dirname(__dirname);
const PACKS_ROOT = path.join(SCAFFOLD_ROOT, 'template-packs');

const PLACEHOLDER_RE = /\{\{[A-Z0-9_]+\}\}/g;

/** Shared Copilot instruction files that are not three-tool skills. */
const COPILOT_ONLY_INSTRUCTIONS = new Set(['api', 'components', 'hooks', 'stories', 'tests']);

/** One synthetic profile per pack family — enough fields for buildTemplateVars() to render fully. */
function syntheticProfile(packId) {
  if (BACKEND_DRY_PACKS.includes(packId)) return fixtureProfile(packId);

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
    ...(packId === 'qa-automation' ? {
      repoType: 'qa-automation',
      testing: { unit: 'none', integration: 'none', e2e: 'playwright' },
      scripts: ['lint', 'test'],
      scriptCommands: { lint: 'eslint .', test: 'playwright test' },
      suggestedSkills: [],
      srcTopLevel: ['src/pages', 'tests'],
    } : {}),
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
    if (!isGeneratedPackFile(relTarget)) continue;
    const raw = readText(srcPath);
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

/** Shared files repeat across packs; read each source once. */
const textCache = new Map();
function readText(file) {
  if (!textCache.has(file)) textCache.set(file, fs.readFileSync(file, 'utf8'));
  return textCache.get(file);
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
    if (!isGeneratedPackFile(relTarget)) continue;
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

/** Claude and Copilot carry the same body as the Cursor command (paths and Copilot ASCII punctuation aside). */
function mirrorBody(text) {
  let t = String(text).replace(/\r\n/g, '\n');
  const fm = t.match(/^---\n[\s\S]*?\n---\n/);
  if (fm) t = t.slice(fm[0].length);
  return t
    .replace(/[\u2014\u2013]/g, '-').replace(/\u2192/g, '->').replace(/[\u201c\u201d]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/\ufffd/g, '')
    .replace(/\]\(([A-Za-z0-9_-]+)\.prompt\.md/g, ']($1.md')
    .replace(/\.(cursor|claude)\/commands\/([A-Za-z0-9<>_-]+)\.md|\.github\/prompts\/([A-Za-z0-9<>_-]+)\.prompt\.md/g, (_, _d, a, b) => `CMD:${a || b}`)
    .replace(/\.(cursor|claude)\/commands\/|\.github\/prompts\//g, 'DIR/')
    .replace(/\s+/g, ' ')
    .trim();
}

function checkMirrorBodies(packId, files) {
  const failures = [];
  for (const [rel, src] of files) {
    const m = rel.replace(/\\/g, '/').match(/^\.cursor\/commands\/(.+)\.md$/);
    if (!m) continue;
    const cursor = mirrorBody(readText(src));
    for (const other of [`.claude/commands/${m[1]}.md`, `.github/prompts/${m[1]}.prompt.md`]) {
      const o = files.get(other);
      if (o && mirrorBody(readText(o)) !== cursor) failures.push(`${packId}: ${other} body differs from .cursor/commands/${m[1]}.md (run: npm run mirrors — Cursor is the source)`);
    }
  }
  return failures;
}

/**
 * Claude Code built-in slash commands win over a project command with the same name.
 * A kit command must not use one. `help` is allowed only with its `kit-help` alias.
 */
const CLAUDE_BUILTINS = new Set([
  'add-dir', 'agents', 'bashes', 'bug', 'clear', 'compact', 'config', 'context', 'cost', 'doctor', 'exit',
  'export', 'help', 'hooks', 'ide', 'init', 'install-github-app', 'login', 'logout', 'mcp', 'memory', 'model',
  'output-style', 'permissions', 'plugin', 'pr-comments', 'privacy-settings', 'release-notes', 'resume',
  'review', 'rewind', 'sandbox', 'security-review', 'status', 'statusline', 'terminal-setup', 'todos',
  'upgrade', 'usage', 'vim',
]);

function checkReservedNames(packId, files) {
  const names = new Set();
  for (const rel of files.keys()) {
    const m = rel.replace(/\\/g, '/').match(/^\.claude\/commands\/(.+)\.md$/);
    if (m) names.add(m[1]);
  }
  const failures = [];
  for (const name of names) {
    if (!CLAUDE_BUILTINS.has(name)) continue;
    if (name === 'help' && names.has('kit-help')) continue;
    failures.push(`${packId}: command "/${name}" is a Claude Code built-in — rename it, or add a kit- alias`);
  }
  return failures;
}

/** The same sub-agents in Claude Code, Cursor, and Copilot. */
function checkMirroredAgents(packId, files) {
  const dirs = { '.claude/agents': new Set(), '.cursor/agents': new Set(), '.github/agents': new Set() };
  for (const relTarget of files.keys()) {
    if (!isGeneratedPackFile(relTarget)) continue;
    const norm = relTarget.replace(/\\/g, '/');
    let m;
    if ((m = norm.match(/^\.claude\/agents\/([^/]+)\.md$/))) dirs['.claude/agents'].add(m[1]);
    else if ((m = norm.match(/^\.cursor\/agents\/([^/]+)\.md$/))) dirs['.cursor/agents'].add(m[1]);
    else if ((m = norm.match(/^\.github\/agents\/([^/]+)\.agent\.md$/))) dirs['.github/agents'].add(m[1]);
  }
  const all = new Set(Object.values(dirs).flatMap((set) => [...set]));
  const failures = [];
  for (const name of all) {
    const missing = Object.entries(dirs).filter(([, set]) => !set.has(name)).map(([dir]) => dir);
    if (missing.length) failures.push(`${packId}: agent "${name}" missing from ${missing.join(', ')}`);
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
    // Shared Copilot-only instruction files are not skills — skip by allowlist.
    if (COPILOT_ONLY_INSTRUCTIONS.has(id)) continue;
    const missing = ['claude', 'cursor', 'copilot'].filter((k) => !has[k]);
    if (missing.length) failures.push(`${packId}: skill "${id}" missing from ${missing.join(', ')}`);
  }
  return failures;
}

/**
 * Size budget — files the model reads on every prompt (AGENTS.md) or every command run stay small,
 * because each extra KB is paid again on every turn. Warnings only: they never fail validate.
 */
export const SIZE_BUDGET = [
  { label: 'AGENTS.md (sent on every prompt)', test: (rel) => rel === 'AGENTS.md', max: 10_000 },
  { label: 'command file', test: (rel) => /^\.cursor\/commands\/[^/]+\.md$/.test(rel), max: 8_000 },
  { label: 'agent file', test: (rel) => /^\.cursor\/agents\/[^/]+\.md$/.test(rel), max: 6_000 },
];

export function checkSizeBudget(packId, files, size = (src) => Buffer.byteLength(readText(src))) {
  const warnings = [];
  for (const [rel, src] of files) {
    const norm = rel.replace(/\\/g, '/');
    const rule = SIZE_BUDGET.find((r) => r.test(norm));
    if (!rule) continue;
    const bytes = size(src);
    if (bytes > rule.max) warnings.push(`${packId}/${norm}: ${(bytes / 1000).toFixed(1)} KB > ${rule.max / 1000} KB budget for an ${rule.label} — move detail to a doc read on demand`);
  }
  return warnings;
}

function main() {
  const packs = listPacks();
  const allFailures = [];
  const allWarnings = new Set();
  const summary = [];

  for (const packId of packs) {
    const profile = syntheticProfile(packId);
    let vars;
    let files;
    try {
      vars = buildPackTemplateVars(SCAFFOLD_ROOT, profile);
      files = listPackFiles(SCAFFOLD_ROOT, packId);
      for (const [target, src] of listSkillFiles(SCAFFOLD_ROOT, profile.suggestedSkills)) {
        files.set(target, src);
      }
    } catch (err) {
      allFailures.push(`${packId}: ${err.message}`);
      summary.push({ packId, fileCount: 0, failures: 1 });
      continue;
    }

    const placeholderFailures = checkPlaceholders(packId, files, vars);
    const mirrorFailures = checkMirroredCommands(packId, files);
    const skillFailures = checkMirroredSkills(packId, files);
    const agentFailures = checkMirroredAgents(packId, files);
    const bodyFailures = checkMirrorBodies(packId, files);
    const reservedFailures = checkReservedNames(packId, files);
    const failures = [...placeholderFailures, ...mirrorFailures, ...skillFailures, ...agentFailures, ...bodyFailures, ...reservedFailures];
    for (const w of checkSizeBudget(packId, files)) allWarnings.add(w);

    summary.push({
      packId,
      fileCount: [...files.keys()].filter(isGeneratedPackFile).length,
      failures: failures.length,
    });
    allFailures.push(...failures);
  }

  console.log('# ai-kit validate\n');
  console.log('| Pack | Files | Failures |');
  console.log('|---|---|---|');
  for (const row of summary) {
    console.log(`| ${row.packId} | ${row.fileCount} | ${row.failures} |`);
  }

  if (allWarnings.size) {
    console.log('\n## Size budget (warnings — not failures)\n');
    for (const w of allWarnings) console.log(`- ${w}`);
  } else {
    console.log('\nSize budget: ok (AGENTS.md ≤ 10 KB, command files ≤ 8 KB, agent files ≤ 6 KB).');
  }

  if (allFailures.length) {
    console.log('\n## Failures\n');
    for (const f of allFailures) console.log(`- ${f}`);
    console.error(`\n${allFailures.length} failure(s).`);
    process.exit(1);
  }

  console.log('\nAll packs valid: no unresolved placeholders, no invalid JSON, commands (same body, no Claude Code built-in names) and agents mirrored across Cursor/Claude/Copilot.');
  process.exit(0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
