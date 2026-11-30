import fs from 'node:fs';
import path from 'node:path';

function walkDir(dir, baseDir, result) {
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walkDir(full, baseDir, result);
    else {
      const rel = path.relative(baseDir, full).replace(/\\/g, '/');
      result.set(rel, full);
    }
  }
}

/** Parse exclude paths from a pack-exclude.txt (comments and blanks ignored). */
function parseExcludeFile(file) {
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));
}

/**
 * Relative paths a pack drops from `shared`, one per line in `pack-exclude.txt`.
 * When the pack uses fragments, also merges `fragments/<id>/pack-exclude.txt`.
 * Lets a JVM pack skip Node-only docs instead of shipping a Vitest guide to a Maven repo.
 */
function readPackExcludes(scaffoldRoot, packId) {
  const excluded = new Set();
  const meta = readPackMeta(scaffoldRoot, packId);
  if (meta?.fragments) {
    for (const rel of parseExcludeFile(
      path.join(scaffoldRoot, 'fragments', meta.fragments, 'pack-exclude.txt'),
    )) {
      excluded.add(rel);
    }
  }
  for (const rel of parseExcludeFile(
    path.join(scaffoldRoot, 'template-packs', packId, 'pack-exclude.txt'),
  )) {
    excluded.add(rel);
  }
  return excluded;
}

/** Optional pack-meta.json: fragment family + stack-only template vars. */
export function readPackMeta(scaffoldRoot, packId) {
  const file = path.join(scaffoldRoot, 'template-packs', packId, 'pack-meta.json');
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    throw new Error(`${file}: invalid JSON (${err.message})`);
  }
}

/**
 * Map a file under fragments/<id>/ to the target relative path written into a product repo.
 * Tool dirs: cursor/ → .cursor/commands/, claude/ → .claude/commands/, github/ → .github/prompts/.
 * Root files (e.g. AGENTS.md.tpl) emit at repo root. `.tpl` suffixes are stripped (content still rendered).
 * README.md and pack-exclude.txt are never emitted.
 */
function fragmentTargetPath(relFromFragmentRoot) {
  const norm = relFromFragmentRoot.replace(/\\/g, '/');
  if (norm === 'README.md' || norm.endsWith('/README.md')) return null;
  if (norm === 'pack-exclude.txt') return null;

  let toolDir = null;
  let rest = null;
  if (norm.startsWith('cursor/')) {
    toolDir = '.cursor/commands';
    rest = norm.slice('cursor/'.length);
  } else if (norm.startsWith('claude/')) {
    toolDir = '.claude/commands';
    rest = norm.slice('claude/'.length);
  } else if (norm.startsWith('github/')) {
    toolDir = '.github/prompts';
    rest = norm.slice('github/'.length);
  } else if (!norm.includes('/')) {
    rest = norm;
  } else {
    return null;
  }

  if (rest.endsWith('.tpl')) rest = rest.slice(0, -'.tpl'.length);

  return toolDir ? `${toolDir}/${rest}` : rest;
}

/** Overlay fragment files into the merge map (pack overrides win later). */
function walkFragmentFiles(scaffoldRoot, fragmentId, result) {
  const root = path.join(scaffoldRoot, 'fragments', fragmentId);
  if (!fs.existsSync(root)) {
    throw new Error(`Pack requests fragments "${fragmentId}" but ${root} is missing`);
  }
  const discovered = new Map();
  walkDir(root, root, discovered);
  const seen = new Map();
  for (const [rel, full] of discovered.entries()) {
    const target = fragmentTargetPath(rel);
    if (!target) continue;
    if (seen.has(target)) {
      throw new Error(
        `fragments/${fragmentId}: ${rel} and ${seen.get(target)} both emit ${target}`,
      );
    }
    seen.set(target, rel);
    result.set(target, full);
  }
}

/**
 * Merge shared + optional fragments + pack templates; pack overrides on same relative path.
 * Drop pack-exclude.txt and pack-meta.json from emit.
 */
export function listPackFiles(scaffoldRoot, packId) {
  const result = new Map();
  const shared = path.join(scaffoldRoot, 'template-packs', 'shared');
  const pack = path.join(scaffoldRoot, 'template-packs', packId);
  walkDir(shared, shared, result);

  const meta = readPackMeta(scaffoldRoot, packId);
  if (meta?.fragments) walkFragmentFiles(scaffoldRoot, meta.fragments, result);

  walkDir(pack, pack, result);

  for (const excluded of readPackExcludes(scaffoldRoot, packId)) result.delete(excluded);
  result.delete('pack-exclude.txt');
  result.delete('pack-meta.json');
  return result;
}

/**
 * Profile template vars plus pack-meta stack blurbs.
 * Meta values may themselves contain {{MANIFEST_FILE}} etc. — expand those first.
 * COPILOT_STACK_LABEL and BACKEND_LABEL default to the pack id when omitted from pack-meta.
 */
export function buildPackTemplateVars(scaffoldRoot, profile) {
  const profileVars = buildTemplateVars(profile);
  const packId = profile.templatePack;
  const meta = readPackMeta(scaffoldRoot, packId);
  const expanded = {};
  if (meta?.vars) {
    for (const [key, value] of Object.entries(meta.vars)) {
      if (Object.prototype.hasOwnProperty.call(profileVars, key)) {
        throw new Error(
          `template-packs/${packId}/pack-meta.json: vars.${key} overrides profile template var`,
        );
      }
      expanded[key] = renderTemplate(String(value ?? ''), profileVars);
    }
  }
  const merged = { ...profileVars, ...expanded };
  if (merged.COPILOT_STACK_LABEL === undefined) merged.COPILOT_STACK_LABEL = packId;
  if (merged.BACKEND_LABEL === undefined) merged.BACKEND_LABEL = packId;
  return merged;
}

/**
 * Skills this kit can generate directly into a repo (`context-kit/scaffold/skills/<id>/`).
 * Each id maps to up to 3 source files, one per tool. A profile's `suggestedSkills` entry that is
 * not in this set (e.g. an org-specific `[CONFIRM ...]` placeholder) is simply not generated.
 */
export const KNOWN_SKILLS = [
  'tanstack-query-best-practices',
  'tanstack-router-best-practices',
  'tanstack-integration-best-practices',
  'i18n-extraction',
];

const SKILL_TARGETS = {
  'claude.SKILL.md': (id) => `.claude/skills/${id}/SKILL.md`,
  'cursor.mdc': (id) => `.cursor/rules/${id}.mdc`,
  'copilot.instructions.md': (id) => `.github/instructions/${id}.instructions.md`,
};

/** Skill files to generate for the ids this repo's profile actually suggested. */
export function listSkillFiles(scaffoldRoot, skillIds) {
  const result = new Map();
  const skillsRoot = path.join(scaffoldRoot, 'skills');
  for (const id of skillIds || []) {
    if (!KNOWN_SKILLS.includes(id)) continue;
    const dir = path.join(skillsRoot, id);
    if (!fs.existsSync(dir)) continue;
    for (const [srcName, toTarget] of Object.entries(SKILL_TARGETS)) {
      const srcPath = path.join(dir, srcName);
      if (fs.existsSync(srcPath)) result.set(toTarget(id), srcPath);
    }
  }
  return result;
}

/** Markdown table of skills actually generated for this profile, or a fallback note. */
export function buildSkillsTable(profile) {
  const ids = (profile.suggestedSkills || []).filter((id) => KNOWN_SKILLS.includes(id));
  if (!ids.length) {
    return '_None detected for this stack._ To add one by hand, copy a folder from `context-kit/scaffold/skills/` in the kit repo.';
  }
  const rows = ids.map(
    (id) => `| \`${id}\` | \`.claude/skills/${id}/SKILL.md\` | \`.cursor/rules/${id}.mdc\` | \`.github/instructions/${id}.instructions.md\` |`,
  );
  return ['| Skill | Claude | Cursor | Copilot |', '|---|---|---|---|', ...rows].join('\n');
}

export function renderTemplate(content, vars) {
  let out = content;
  for (const [key, value] of Object.entries(vars)) {
    out = out.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), String(value ?? ''));
  }
  return out;
}

function runPrefix(packageManager) {
  if (packageManager === 'yarn') return 'yarn';
  if (packageManager === 'pnpm') return 'pnpm';
  if (packageManager === 'maven' || packageManager === 'gradle') return '';
  return 'npm run';
}

export function isJvmProfile(profile) {
  return profile.buildSystem === 'maven' || profile.buildSystem === 'gradle';
}

export function isStaticProfile(profile) {
  return profile.buildSystem === 'make-docker';
}

export function isOtherBackendProfile(profile) {
  return profile.buildSystem === 'dotnet' || profile.buildSystem === 'go' || profile.buildSystem === 'php';
}

export function isPythonProfile(profile) {
  return profile.buildSystem === 'python';
}

/** Checkboxes from this repo's build manifest — do not invent tools. */
export function buildQualityGateChecklist(profile) {
  if (isStaticProfile(profile)) return buildStaticQualityGateChecklist(profile);
  if (isPythonProfile(profile)) return buildPythonQualityGateChecklist(profile);
  if (isOtherBackendProfile(profile)) return buildOtherBackendQualityGateChecklist(profile);
  return isJvmProfile(profile)
    ? buildJvmQualityGateChecklist(profile)
    : buildNodeQualityGateChecklist(profile);
}

function diffScopeLine(prBase) {
  return (
    '**Diff scope:** changed files only. Union of staged (`git diff --name-only --cached`), ' +
    'unstaged (`git diff --name-only`), untracked (`git ls-files --others --exclude-standard`), ' +
    `and commits (\`git diff --name-only ${prBase}...HEAD\`). Staged-only is not enough. ` +
    'Do not check unchanged files. Skip a check with no matching changed files and say why.'
  );
}

function buildStaticQualityGateChecklist(profile) {
  const c = profile.commands || {};
  const manifest = profile.manifestFile || 'Makefile';
  const prBase = profile.prBase || profile.git?.defaultBranch || 'master';
  const lines = [
    diffScopeLine(prBase),
    `Commands from this repo's \`${manifest}\`, \`Dockerfile\`, and \`docker-compose.yml\` (re-read each run). ` +
    'Do **not** invent `npm`, `yarn`, Vitest, Jest, or Maven/Gradle tasks.',
  ];
  if (c.bundle && c.bundle !== '[CONFIRM bundle command]') {
    lines.push(`- [ ] \`${c.bundle}\` (JS bundle — **only if** diff touches \`scripts/common/\`, Makefile, or \`lib/compiler.jar\`)`);
  } else {
    lines.push('- [ ] JS bundle — **N/A** or [CONFIRM] (no Makefile target detected; cite evidence)');
  }
  if (c.dockerBuild && !c.dockerBuild.startsWith('[CONFIRM')) {
    lines.push(`- [ ] \`${c.dockerBuild}\` (Docker image — **only if** diff touches runtime assets: JS bundle, scripts, styles, html, conf, images, Dockerfile, compose)`);
  }
  lines.push('- [ ] Unit tests — **N/A** (no test runner in this repo; cite evidence)');
  lines.push('- [ ] Integration tests — **N/A** (no test runner in this repo; cite evidence)');
  lines.push('- [ ] E2e — **N/A** or manual browser verify only (no Playwright/Cypress here)');
  lines.push('- [ ] Lint / static analysis — **N/A** unless declared in Makefile or CI config');
  lines.push('- [ ] Dependency advisories — **N/A** (no npm/Maven/Gradle manifest; cite evidence)');
  if (profile.qualityGate?.hasSonar) {
    lines.push('- [ ] **CI quality gate (SonarQube)** — after push, paste the pipeline result');
  } else {
    lines.push('- [ ] SonarQube — **N/A** (no sonar config in this repo; cite evidence)');
  }
  return lines.join('\n');
}

function buildPythonQualityGateChecklist(profile) {
  const c = profile.commands || {};
  const manifest = profile.manifestFile || 'requirements.txt';
  const prBase = profile.prBase || profile.git?.defaultBranch || 'master';
  const lines = [
    diffScopeLine(prBase),
    `Commands from this repo's \`${manifest}\`${profile.stack?.databricksBundle ? ', `databricks.yml`,' : ''} and \`Jenkinsfile\` (re-read each run). ` +
    'Do **not** invent `npm`, `yarn`, Maven, or Gradle tasks.',
  ];
  if (c.lint) {
    lines.push(`- [ ] \`${c.lint}\` (${profile.qualityGate?.lintTool})`);
  } else {
    lines.push('- [ ] Lint / static analysis — **N/A** (no ruff/flake8/black/pylint config in this repo; cite evidence)');
  }
  if (profile.testing.unit !== 'none') {
    lines.push(`- [ ] \`${c.unit}\` (unit — must pass)`);
  } else {
    lines.push('- [ ] Unit tests — **N/A** or [CONFIRM] (no pytest config detected; cite evidence)');
  }
  if (profile.testing.integration !== 'none') {
    lines.push(`- [ ] \`${c.unit} tests/integration\` (integration — needs the real dependency; unavailable = **skipped**, not fail)`);
  } else {
    lines.push('- [ ] Integration tests — **N/A** (no `tests/integration` folder in this repo; cite evidence)');
  }
  lines.push('- [ ] E2e — **N/A** (ETL/Databricks job repo, no UI layer)');
  if (profile.stack?.databricksBundle) {
    lines.push(`- [ ] \`${c.build}\` (Databricks Asset Bundle validation — **only if** diff touches \`databricks.yml\` or \`src/\`)`);
  }
  lines.push(
    '- [ ] **Dependency advisories** (high/critical) — `pip-audit` **only if** already installed/declared. **60s max.** Not declared = **N/A**, do not install it. Do not invent Veracode.',
  );
  if (profile.qualityGate?.hasSonar) {
    lines.push('- [ ] **CI quality gate (SonarQube)** — after push, paste the pipeline result');
  } else {
    lines.push('- [ ] SonarQube — **N/A** (no sonar config in this repo; cite evidence)');
  }
  return lines.join('\n');
}

function buildNodeQualityGateChecklist(profile) {
  const scripts = profile.scripts || [];
  const run = runPrefix(profile.packageManager);
  const prBase = profile.prBase || profile.git?.defaultBranch || 'develop';
  const lines = [
    diffScopeLine(prBase),
    'Scripts from this repo’s `package.json` (re-read each run — they can change). Do **not** invent a tool that is not here.',
  ];
  if (scripts.includes('lint')) lines.push(`- [ ] \`${run} lint\``);
  const formatScript = profile.qualityGate?.formatScript;
  if (formatScript) lines.push(`- [ ] \`${run} ${formatScript}\``);
  const typecheckScript = ['typecheck', 'type-check', 'check-types'].find((name) => scripts.includes(name))
    || scripts.find((name) => /\btsc\b[^&|;]*--noEmit/.test(String(profile.scriptCommands?.[name] || '')));
  if (typecheckScript) lines.push(`- [ ] \`${run} ${typecheckScript}\``);
  if (scripts.includes('test')) lines.push(`- [ ] \`${run} test\` (must pass)`);
  if (scripts.includes('build')) lines.push(`- [ ] \`${run} build\``);
  const auditScript = ['audit', 'security', 'veracode'].find((k) => scripts.includes(k));
  if (auditScript) {
    lines.push(`- [ ] \`${run} ${auditScript}\` (high/critical; **60s max** — timeout = skipped, not fail)`);
  } else {
    const auditCmd =
      profile.packageManager === 'pnpm'
        ? '`pnpm audit --audit-level high --prod`'
        : profile.packageManager === 'npm'
          ? '`npm audit --omit=dev --audit-level=high`'
          : '`yarn npm audit --environment production --severity high` (Yarn Berry) or `yarn audit --groups dependencies --level high` (Yarn 1)';
    lines.push(
      `- [ ] **Dependency advisories** (high/critical) — ${auditCmd}. **60s max.** Timeout / no network = skipped (not fail). Do not install. Do not invent Veracode.`,
    );
  }
  if (profile.qualityGate?.hasSonar) {
    lines.push(
      '- [ ] **CI quality gate (SonarQube)** — after push, paste the pipeline result. Do **not** run `sonar-scanner` unless it is a script in `package.json`.',
    );
  } else {
    lines.push('- [ ] SonarQube — **N/A** (no sonar config/script in this repo; cite evidence)');
  }
  return lines.join('\n');
}

function buildJvmQualityGateChecklist(profile) {
  const c = profile.commands || {};
  const manifest = profile.manifestFile || 'pom.xml';
  const isMaven = profile.buildSystem === 'maven';
  const prBase = profile.prBase || profile.git?.defaultBranch || 'master';
  const lines = [
    diffScopeLine(prBase),
    `Goals/tasks from this repo’s \`${manifest}\` (re-read each run — they can change). Do **not** invent a tool that is not here.`,
  ];

  if (c.lint) {
    lines.push(`- [ ] \`${c.lint}\` (${profile.qualityGate?.lintTool})`);
  } else {
    lines.push('- [ ] Static analysis — **N/A** (no Spotless/Checkstyle/PMD in this build; cite evidence)');
  }
  if (c.unit) lines.push(`- [ ] \`${c.unit}\` (unit — must pass)`);
  if (c.integration) {
    lines.push(
      `- [ ] \`${c.integration}\` (integration${
        profile.testing.integration !== 'none' ? ` — ${profile.testing.integration}` : ''
      }). Needs Docker if Testcontainers is used — no Docker = **skipped**, not fail`,
    );
  }
  if (c.build) lines.push(`- [ ] \`${c.build}\``);

  const auditCmd = isMaven
    ? '`mvn org.owasp:dependency-check-maven:check` **only if** the plugin is declared in `pom.xml`'
    : '`./gradlew dependencyCheckAnalyze` **only if** the plugin is applied';
  lines.push(
    `- [ ] **Dependency advisories** (high/critical) — ${auditCmd}. **60s max.** Not declared = **N/A**, do not add the plugin. Do not invent Veracode.`,
  );

  if (profile.qualityGate?.hasSonar) {
    lines.push(
      `- [ ] **CI quality gate (SonarQube)** — after push, paste the pipeline result. Do **not** run \`sonar-scanner\` locally unless the plugin is declared in \`${manifest}\`.`,
    );
  } else {
    lines.push('- [ ] SonarQube — **N/A** (no sonar config/plugin in this repo; cite evidence)');
  }
  return lines.join('\n');
}

function buildOtherBackendQualityGateChecklist(profile) {
  const c = profile.commands || {};
  const manifest = profile.manifestFile || '[CONFIRM manifest]';
  const prBase = profile.prBase || profile.git?.defaultBranch || 'master';
  const lines = [
    diffScopeLine(prBase),
    `Commands from \`${manifest}\`. Do **not** invent npm, Yarn, Vitest, Jest, Maven, or a browser runner.`,
  ];
  if (c.unit && !String(c.unit).startsWith('[CONFIRM')) lines.push(`- [ ] \`${c.unit}\``);
  else lines.push('- [ ] Unit tests — [CONFIRM] (no runner detected; cite the manifest)');
  if (c.build && !String(c.build).startsWith('[CONFIRM')) lines.push(`- [ ] \`${c.build}\``);
  lines.push('- [ ] E2e — **N/A** (no UI runner in this service)');
  lines.push(profile.qualityGate?.hasSonar
    ? '- [ ] **CI quality gate (SonarQube)** — after push, paste the pipeline result'
    : '- [ ] SonarQube — **N/A** (no sonar config in this repo; cite evidence)');
  return lines.join('\n');
}

function otherBackendTestCommands(profile) {
  const c = profile.commands || {};
  return {
    testImport: c.testImport || 'the test style already in this repo',
    unitCmd: c.unit || '[CONFIRM]',
    integrationCmd: c.integration || 'N/A',
    e2eCmd: 'N/A',
    buildCmd: c.build || '[CONFIRM]',
  };
}

/**
 * A test repo's run command, from its own scripts: `test` when it runs the runner, else the first script
 * that runs it without extra modes (last-failed, merge, report, show, codegen), else `npx <runner>`.
 */
export function qaRunCommand(profile) {
  const run = runPrefix(profile.packageManager);
  const runner = { playwright: /playwright\s+test/, cypress: /cypress\s+run/, selenium: /\bwdio\b/ }[profile.testing.e2e];
  const cmds = profile.scriptCommands || {};
  const ok = (name) => runner && runner.test(String(cmds[name] || '')) && !/--last-failed|merge-reports|show-report|codegen|--ui\b|--debug\b/.test(String(cmds[name]));
  const name = ['test', 'test:e2e', 'e2e'].find(ok) || Object.keys(cmds).find(ok);
  if (name) return `${run} ${name}`.trim();
  return { playwright: 'npx playwright test', cypress: 'npx cypress run', selenium: 'npx wdio run wdio.conf.ts' }[profile.testing.e2e] || '[CONFIRM test command]';
}

function nodeTestCommands(profile) {
  if (profile.repoType === 'qa-automation') {
    const e2eCmd = qaRunCommand(profile);
    return { testImport: 'the fixtures and page objects already in this repo', unitCmd: 'N/A (test repo)', e2eCmd, integrationCmd: 'N/A (test repo)', buildCmd: 'N/A (test repo)' };
  }
  const nodeBackend = profile.repoType === 'node-service' || profile.repoType === 'node-library';
  const run = runPrefix(profile.packageManager);
  const testImport = nodeBackend
    ? 'the test style already in this repo — do not invent test-utils'
    : profile.testing.unit === 'vitest' ? "'test-utils'" : '[CONFIRM test helper path]';
  const unitCmd = profile.scripts.includes('test')
    ? `${run} test`.trim()
    : '[CONFIRM]';
  let e2eCmd = 'N/A';
  if (profile.testing.e2e === 'playwright') {
    e2eCmd = profile.scripts.includes('test:subsystem') ? 'yarn test:subsystem' : 'yarn test:playwright';
  } else if (profile.testing.e2e === 'cypress') {
    e2eCmd = 'yarn cypress run';
  } else if (profile.testing.e2e === 'selenium') {
    e2eCmd = '[CONFIRM selenium/wdio command]';
  }
  const buildCmd = profile.scripts.includes('build') ? `${run} build`.trim() : '[CONFIRM]';
  return { testImport, unitCmd, e2eCmd, integrationCmd: unitCmd, buildCmd };
}

function jvmTestCommands(profile) {
  const c = profile.commands || {};
  return {
    testImport: profile.testing.unit === 'junit5' ? 'JUnit 5 (`org.junit.jupiter`)' : `[CONFIRM ${profile.testing.unit}]`,
    unitCmd: c.unit || '[CONFIRM]',
    integrationCmd: c.integration || '[CONFIRM]',
    e2eCmd: 'N/A',
    buildCmd: c.build || '[CONFIRM]',
  };
}

function pythonTestCommands(profile) {
  const c = profile.commands || {};
  return {
    testImport: profile.testing.unit === 'pytest' ? 'pytest fixtures (`tests/**`)' : '[CONFIRM test helper]',
    unitCmd: c.unit || '[CONFIRM]',
    integrationCmd: profile.testing.integration !== 'none' ? `${c.unit} tests/integration` : 'N/A',
    e2eCmd: 'N/A',
    buildCmd: c.build || '[CONFIRM]',
  };
}

function staticTestCommands(profile) {
  const c = profile.commands || {};
  return {
    testImport: 'N/A — no automated test runner',
    unitCmd: 'N/A',
    integrationCmd: 'N/A',
    e2eCmd: 'N/A — manual browser verify only',
    buildCmd: c.build || c.dockerBuild || '[CONFIRM]',
    bundleCmd: c.bundle || '[CONFIRM]',
    bundleAltCmd: c.bundleAlt || '[CONFIRM]',
    dockerUpCmd: c.dockerUp || '[CONFIRM]',
    dockerDownCmd: c.dockerDown || 'N/A',
  };
}

export function buildTemplateVars(profile) {
  const jvm = isJvmProfile(profile);
  const staticProfile = isStaticProfile(profile);
  const pythonProfile = isPythonProfile(profile);
  const { testImport, unitCmd, e2eCmd, integrationCmd, buildCmd, bundleCmd, bundleAltCmd, dockerUpCmd, dockerDownCmd } =
    staticProfile ? staticTestCommands(profile)
    : jvm ? jvmTestCommands(profile)
    : pythonProfile ? pythonTestCommands(profile)
    : isOtherBackendProfile(profile) ? otherBackendTestCommands(profile)
    : nodeTestCommands(profile);

  const structureSource = profile.srcTopLevel.length
    ? profile.srcTopLevel
    : jvm ? (profile.modules.length ? profile.modules : ['src/main/java']) : ['src'];
  const structureRows = structureSource
    .map((d) => `| \`${d.replace(/\/$/, '')}/\` | [CONFIRM role] |`)
    .join('\n');

  const testingLayers = [];
  if (profile.testing.unit !== 'none') {
    const unitPath = jvm ? '`src/test/java/**`' : pythonProfile ? '`tests/**`' : '`src/**`';
    testingLayers.push(
      `| **Unit** | ${profile.testing.unit} | ${unitPath} | \`${unitCmd}\` |`,
    );
  }
  if (jvm && profile.testing.integration !== 'none') {
    testingLayers.push(
      `| **Integration** | ${profile.testing.integration} | \`src/test/java/**\` | \`${integrationCmd}\` |`,
    );
  }
  if (pythonProfile && profile.testing.integration !== 'none') {
    testingLayers.push(
      `| **Integration** | ${profile.testing.integration} | \`tests/integration/**\` | \`${integrationCmd}\` |`,
    );
  }
  if (!jvm && !pythonProfile && profile.testing.e2e !== 'none') {
    testingLayers.push(`| **E2e/subsystem** | ${profile.testing.e2e} | ${profile.testing.testDir ? `\`${profile.testing.testDir}/\`` : 'e2e folder'} | \`${e2eCmd}\` |`);
  }

  const languageLabel = staticProfile
    ? 'JavaScript (static HTML/JS admin tool)'
    : jvm
      ? `Java ${profile.stack.java || '[CONFIRM]'}${profile.stack.springBoot ? ' + Spring Boot' : ''}`
      : pythonProfile
        ? `Python ${profile.stack.python || '[CONFIRM]'}${profile.stack.databricksBundle ? ' + Databricks Asset Bundle (PySpark)' : profile.stack.pyspark ? ' + PySpark' : ''}`
        : profile.buildSystem === 'php'
          ? 'PHP'
        : profile.buildSystem === 'dotnet'
          ? '.NET'
          : profile.buildSystem === 'go'
            ? `Go${profile.stack.go ? ` ${profile.stack.go}` : ''}`
            : profile.repoType === 'node-service' || profile.repoType === 'node-library'
              ? (profile.language === 'typescript' ? 'Node.js + TypeScript' : 'Node.js')
            : profile.repoType === 'qa-automation'
              ? `${{ playwright: 'Playwright', cypress: 'Cypress', selenium: 'WebdriverIO / Selenium' }[profile.testing.e2e] || 'UI test'} + ${profile.language === 'typescript' ? 'TypeScript' : 'JavaScript'}`
              : `React ${profile.stack.react || '[CONFIRM]'}, TypeScript`;

  return {
    REPO_NAME: profile.repoName,
    REPO_TYPE: profile.repoType,
    REFERENCE_REPO: profile.referenceRepo,
    PR_BASE: profile.prBase,
    BITBUCKET_HOST: profile.git.bitbucketHost || process.env.BITBUCKET_HOST || '[CONFIRM]',
    BITBUCKET_PROJECT: profile.git.bitbucketProject,
    BITBUCKET_REPO: profile.git.bitbucketRepo,
    PACKAGE_MANAGER: staticProfile ? 'none (no npm/yarn)' : profile.packageManager,
    BUILD_SYSTEM: staticProfile
      ? 'Makefile + Docker'
      : pythonProfile
        ? (profile.stack.databricksBundle ? 'Python (pip) + Databricks Asset Bundle' : 'Python (pip)')
        : profile.buildSystem,
    MANIFEST_FILE: profile.manifestFile,
    LANGUAGE: profile.language,
    LANGUAGE_LABEL: languageLabel,
    JAVA_VERSION: profile.stack.java || '[CONFIRM]',
    PYTHON_VERSION: profile.stack.python || '[CONFIRM]',
    DATABRICKS_BUNDLE: profile.stack.databricksBundle ? 'yes (databricks.yml present)' : 'no',
    REACT_VERSION: profile.stack.react || '[CONFIRM]',
    MODULE_COUNT: profile.modules.length,
    UNIT_TEST_RUNNER: profile.testing.unit,
    INTEGRATION_TEST_RUNNER: profile.testing.integration || 'none',
    E2E_TEST_RUNNER: profile.testing.e2e,
    UNIT_TEST_CMD: unitCmd,
    INTEGRATION_TEST_CMD: integrationCmd,
    E2E_TEST_CMD: e2eCmd,
    BUILD_CMD: buildCmd,
    BUNDLE_CMD: bundleCmd,
    BUNDLE_CMD_ALT: bundleAltCmd,
    DOCKER_UP_CMD: dockerUpCmd,
    DOCKER_DOWN_CMD: dockerDownCmd,
    INSTALL_CMD: profile.commands?.install || 'N/A',
    DEPLOY_CMD: profile.commands?.bundleDeploy || 'N/A',
    LINT_CMD: profile.commands?.lint || (profile.scripts?.includes('lint') ? `${runPrefix(profile.packageManager)} lint`.trim() : 'N/A'),
    TEST_IMPORT: testImport,
    SKILLS_SUGGESTED: profile.suggestedSkills.join(', ') || 'none (optional)',
    SKILLS_TABLE: buildSkillsTable(profile),
    STRUCTURE_TABLE_ROWS: structureRows,
    TESTING_LAYERS_TABLE: testingLayers.join('\n') || '| None detected | — | — | [CONFIRM] |',
    GENERATE_E2E_COMMAND: (profile.testing.e2e !== 'none' && !staticProfile && !pythonProfile) ? '/generate-e2e-tests' : '(skip — no e2e runner)',
    ROUTER_NOTE: staticProfile
      ? 'After JS changes under `scripts/common/`, rebuild the bundle before Docker.'
      : profile.stack.tanstackRouter ? 'Run `yarn generate-routes` after route changes.' : '',
    I18N_NAMESPACE: profile.repoName,
    QUALITY_GATE_CHECKLIST: buildQualityGateChecklist(profile),
  };
}

export function planGeneration(scaffoldRoot, profile) {
  const packId = profile.templatePack;
  const files = listPackFiles(scaffoldRoot, packId);
  for (const [target, src] of listSkillFiles(scaffoldRoot, profile.suggestedSkills)) {
    files.set(target, src);
  }
  const plan = [...files.keys()].map((target) => ({ target, action: 'create' }));
  return { packId, plan, vars: buildPackTemplateVars(scaffoldRoot, profile), files };
}

export function formatProfileYaml(profile) {
  const jvm = isJvmProfile(profile);
  const staticProfile = isStaticProfile(profile);
  const pythonProfile = isPythonProfile(profile);
  return [
    `# Repo profile — ${profile.repoName}`,
    `repoType: ${profile.repoType}`,
    `templatePack: ${profile.templatePack}`,
    `referenceRepo: ${profile.referenceRepo}`,
    `language: ${profile.language}`,
    `buildSystem: ${profile.buildSystem}`,
    `manifestFile: ${profile.manifestFile}`,
    `packageManager: ${profile.packageManager}`,
    ...(staticProfile ? [`bundleTool: ${profile.stack.bundleTool || 'none'}`, `webServer: ${profile.stack.webServer || 'none'}`] : []),
    ...(jvm ? [`java: ${profile.stack.java || '[CONFIRM]'}`, `springBoot: ${profile.stack.springBoot ? 'yes' : 'no'}`] : []),
    ...(pythonProfile ? [`python: ${profile.stack.python || '[CONFIRM]'}`, `databricksBundle: ${profile.stack.databricksBundle ? 'yes' : 'no'}`] : []),
    `unitTest: ${profile.testing.unit}`,
    ...(jvm || pythonProfile ? [`integrationTest: ${profile.testing.integration}`] : []),
    `e2eTest: ${profile.testing.e2e}`,
    ...(jvm || pythonProfile
      ? [`lintTool: ${profile.qualityGate?.lintTool || 'none'}`]
      : [`formatScript: ${profile.qualityGate?.formatScript || 'none'}`]),
    `hasSonar: ${profile.qualityGate?.hasSonar ? 'yes' : 'no'}`,
    `prBase: ${profile.prBase}`,
    profile.git.host === 'github'
      ? `github: ${(String(profile.git.remote || '').match(/github[^/:]*[/:]([^/]+\/[^/.]+)/) || [])[1] || `${profile.git.bitbucketProject}/${profile.git.bitbucketRepo}`}`
      : `bitbucket: ${profile.git.bitbucketProject}/${profile.git.bitbucketRepo}`,
    `suggestedSkills: [${profile.suggestedSkills.join(', ')}]`,
    `existingContext:`,
    `  AGENTS.md: ${profile.existingContext.agentsMd}`,
    ...(jvm && profile.modules.length
      ? [`modules: (${profile.modules.length})`, ...profile.modules.map((m) => `  - ${m}`)]
      : []),
    `confirm:`,
    ...(profile.confirm || []).map((c) => `  - ${c}`),
    `srcTopLevel:`,
    ...profile.srcTopLevel.map((d) => `  - ${d}`),
  ].join('\n');
}
