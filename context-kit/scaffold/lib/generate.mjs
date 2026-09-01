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

/** Merge shared + pack templates; pack overrides shared on same relative path */
export function listPackFiles(scaffoldRoot, packId) {
  const result = new Map();
  const shared = path.join(scaffoldRoot, 'template-packs', 'shared');
  const pack = path.join(scaffoldRoot, 'template-packs', packId);
  walkDir(shared, shared, result);
  walkDir(pack, pack, result);
  return result;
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
  return 'npm run';
}

/** Checkboxes from this repo's package.json — do not invent tools. */
export function buildQualityGateChecklist(profile) {
  const scripts = profile.scripts || [];
  const run = runPrefix(profile.packageManager);
  const lines = [
    'Scripts from this repo’s `package.json` (re-read each run — they can change). Do **not** invent a tool that is not here.',
  ];
  if (scripts.includes('lint')) lines.push(`- [ ] \`${run} lint\``);
  const formatScript = profile.qualityGate?.formatScript;
  if (formatScript) lines.push(`- [ ] \`${run} ${formatScript}\``);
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

export function buildTemplateVars(profile) {
  const testImport = profile.testing.unit === 'vitest' ? "'test-utils'" : '[CONFIRM test helper path]';
  const unitCmd = profile.scripts.includes('test') ? 'yarn test' : '[CONFIRM]';
  let e2eCmd = 'N/A';
  if (profile.testing.e2e === 'playwright') {
    e2eCmd = profile.scripts.includes('test:subsystem') ? 'yarn test:subsystem' : 'yarn test:playwright';
  } else if (profile.testing.e2e === 'cypress') {
    e2eCmd = 'yarn cypress run';
  } else if (profile.testing.e2e === 'selenium') {
    e2eCmd = '[CONFIRM selenium/wdio command]';
  }

  const skillsInstall = profile.suggestedSkills.length
    ? `# Optional skills — replace with your org's skills registry\n# Example: npx skills add <skills-git-url> ${profile.suggestedSkills.map((s) => `-s ${s}`).join(' ')} --agent cursor\n# Omit -y so install waits for confirmation. iCIMS: see ai-context-kit/examples/icims/README.md`
    : '# Optional: add verify-ui or org-specific skills — see examples/ in ai-context-kit';

  const structureRows = (profile.srcTopLevel.length ? profile.srcTopLevel : ['src'])
    .map((d) => `| \`${d}/\` | [CONFIRM role] |`)
    .join('\n');

  const testingLayers = [];
  if (profile.testing.unit !== 'none') {
    testingLayers.push(`| **Unit/component** | ${profile.testing.unit} | \`src/**\` | \`${unitCmd}\` |`);
  }
  if (profile.testing.e2e !== 'none') {
    testingLayers.push(`| **E2e/subsystem** | ${profile.testing.e2e} | e2e folder | \`${e2eCmd}\` |`);
  }

  return {
    REPO_NAME: profile.repoName,
    REPO_TYPE: profile.repoType,
    REFERENCE_REPO: profile.referenceRepo,
    PR_BASE: profile.prBase,
    BITBUCKET_PROJECT: profile.git.bitbucketProject,
    BITBUCKET_REPO: profile.git.bitbucketRepo,
    PACKAGE_MANAGER: profile.packageManager,
    REACT_VERSION: profile.stack.react || '[CONFIRM]',
    UNIT_TEST_RUNNER: profile.testing.unit,
    E2E_TEST_RUNNER: profile.testing.e2e,
    UNIT_TEST_CMD: unitCmd,
    E2E_TEST_CMD: e2eCmd,
    TEST_IMPORT: testImport,
    SKILLS_SUGGESTED: profile.suggestedSkills.join(', ') || 'none (optional)',
    SKILLS_INSTALL_CMD: skillsInstall,
    STRUCTURE_TABLE_ROWS: structureRows,
    TESTING_LAYERS_TABLE: testingLayers.join('\n') || '| None detected | — | — | [CONFIRM] |',
    GENERATE_E2E_COMMAND: profile.testing.e2e !== 'none' ? '/generate-e2e-tests' : '(skip — no e2e runner)',
    ROUTER_NOTE: profile.stack.tanstackRouter ? 'Run `yarn generate-routes` after route changes.' : '',
    I18N_NAMESPACE: profile.repoName,
    QUALITY_GATE_CHECKLIST: buildQualityGateChecklist(profile),
  };
}

export function planGeneration(scaffoldRoot, profile) {
  const packId = profile.templatePack;
  const files = listPackFiles(scaffoldRoot, packId);
  const plan = [...files.keys()].map((target) => ({ target, action: 'create' }));
  return { packId, plan, vars: buildTemplateVars(profile), files };
}

export function formatProfileYaml(profile) {
  return [
    `# Repo profile — ${profile.repoName}`,
    `repoType: ${profile.repoType}`,
    `templatePack: ${profile.templatePack}`,
    `referenceRepo: ${profile.referenceRepo}`,
    `language: ${profile.language}`,
    `packageManager: ${profile.packageManager}`,
    `unitTest: ${profile.testing.unit}`,
    `e2eTest: ${profile.testing.e2e}`,
    `formatScript: ${profile.qualityGate?.formatScript || 'none'}`,
    `hasSonar: ${profile.qualityGate?.hasSonar ? 'yes' : 'no'}`,
    `prBase: ${profile.prBase}`,
    `bitbucket: ${profile.git.bitbucketProject}/${profile.git.bitbucketRepo}`,
    `suggestedSkills: [${profile.suggestedSkills.join(', ')}]`,
    `existingContext:`,
    `  AGENTS.md: ${profile.existingContext.agentsMd}`,
    `confirm:`,
    ...(profile.confirm || []).map((c) => `  - ${c}`),
    `srcTopLevel:`,
    ...profile.srcTopLevel.map((d) => `  - ${d}`),
  ].join('\n');
}
