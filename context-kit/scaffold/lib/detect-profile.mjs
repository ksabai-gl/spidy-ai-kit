import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const TEST_RUNNERS = {
  vitest: ['vitest', '@vitest/coverage-v8'],
  jest: ['jest', '@jest/core'],
  mocha: ['mocha', '@types/mocha'],
};

const E2E_TOOLS = {
  playwright: ['@playwright/test', 'playwright'],
  cypress: ['cypress'],
  selenium: ['selenium-webdriver', 'webdriverio', '@wdio/cli'],
};

function readJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function dirExists(root, rel) {
  return fs.existsSync(path.join(root, rel)) && fs.statSync(path.join(root, rel)).isDirectory();
}

function fileExists(root, rel) {
  return fs.existsSync(path.join(root, rel)) && fs.statSync(path.join(root, rel)).isFile();
}

function detectFormatScript(scriptKeys) {
  const order = ['format:check', 'prettier:check', 'check-format', 'lint:prettier', 'format', 'prettier'];
  return order.find((k) => scriptKeys.includes(k)) || null;
}

function fileContains(root, rel, needle) {
  try {
    const full = path.join(root, rel);
    if (!fs.existsSync(full) || !fs.statSync(full).isFile()) return false;
    return fs.readFileSync(full, 'utf8').toLowerCase().includes(needle.toLowerCase());
  } catch {
    return false;
  }
}

function globExists(root, pattern) {
  // simple: check common paths for pattern intent
  return false;
}

function detectPackageManager(root) {
  if (fileExists(root, 'yarn.lock')) return 'yarn';
  if (fileExists(root, 'pnpm-lock.yaml')) return 'pnpm';
  if (fileExists(root, 'package-lock.json')) return 'npm';
  return '[CONFIRM]';
}

function detectFromDeps(deps, map) {
  const all = { ...deps };
  for (const [name, keys] of Object.entries(map)) {
    if (keys.some((k) => all[k])) return name;
  }
  return null;
}

function detectAllFromDeps(deps, map) {
  const all = { ...deps };
  return Object.entries(map)
    .filter(([, keys]) => keys.some((k) => all[k]))
    .map(([name]) => name);
}

function getMajor(version) {
  if (!version || typeof version !== 'string') return null;
  const m = version.match(/(\d+)/);
  return m ? m[1] : null;
}

function listTopLevelDirs(root, sub = 'src') {
  const full = path.join(root, sub);
  if (!dirExists(root, sub)) return [];
  return fs.readdirSync(full, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => `${sub}/${d.name}`)
    .sort();
}

function tryGit(root, args) {
  try {
    return execSync(`git ${args}`, { cwd: root, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim();
  } catch {
    return null;
  }
}

function parseBitbucketRemote(remote) {
  if (!remote) return { host: null, project: '[CONFIRM]', repo: '[CONFIRM]' };
  const ssh = remote.match(/ssh:\/\/git@[^/]+\:\d+\/([^/]+)\/([^.]+)/);
  if (ssh) return { host: 'bitbucket', project: ssh[1].toUpperCase(), repo: ssh[2] };
  const https = remote.match(/\/([^/]+)\/([^/.]+)(?:\.git)?$/);
  if (https) return { host: 'bitbucket', project: https[1].toUpperCase(), repo: https[2] };
  return { host: null, project: '[CONFIRM]', repo: '[CONFIRM]' };
}

/**
 * @param {string} repoPath absolute or relative path to repo root
 */
export function detectProfile(repoPath) {
  const root = path.resolve(repoPath);
  const pkgPath = path.join(root, 'package.json');

  if (!fileExists(root, 'package.json')) {
    throw new Error(`No package.json at ${root}`);
  }

  const pkg = readJson(pkgPath);
  const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };

  const unitRunners = detectAllFromDeps(deps, TEST_RUNNERS);
  const e2eTools = detectAllFromDeps(deps, E2E_TOOLS);
  const unitTest = unitRunners[0] || 'none';
  const e2eTest = e2eTools[0] || 'none';

  const hasTypeScript = fileExists(root, 'tsconfig.json');
  const hasStorybook = Boolean(deps['@storybook/react'] || deps['storybook'] || dirExists(root, '.storybook'));
  const hasTanstackRouter = Boolean(deps['@tanstack/react-router']);
  const hasTanstackQuery = Boolean(deps['@tanstack/react-query']);
  const hasReact = Boolean(deps.react);
  const hasMui = Boolean(deps['@mui/material'] || deps['@icims-design-system/mui-core']);
  const hasI18n = Boolean(deps['react-i18next'] || deps['@icims-design-system/i18next']);

  const folders = {
    src: dirExists(root, 'src'),
    routes: dirExists(root, 'src/routes'),
    stories: dirExists(root, 'src/stories'),
    components: dirExists(root, 'src/components'),
    api: dirExists(root, 'src/api'),
    testUtils: dirExists(root, 'src/test-utils'),
    playwrightFolder: dirExists(root, 'test') || dirExists(root, 'e2e'),
    cypressFolder: dirExists(root, 'cypress'),
  };

  let repoType = 'unknown';
  if (hasStorybook && !hasTanstackRouter && folders.components) repoType = 'dc-library';
  else if (hasTanstackRouter && folders.routes) repoType = 'spa';
  else if (hasReact && folders.components) repoType = 'frontend';
  else if (folders.src) repoType = 'frontend';

  let referenceRepo = '[CONFIRM — add similar repo to workspace]';
  if (repoType === 'dc-library') {
    referenceRepo = '[CONFIRM — similar component library in your org]';
  } else if (repoType === 'spa') {
    referenceRepo = '[CONFIRM — similar SPA in your org]';
  }

  const suggestedSkills = [];
  if (hasReact && (unitTest === 'vitest' || e2eTest === 'playwright')) {
    suggestedSkills.push('verify-ui');
  }
  if (hasTanstackQuery) suggestedSkills.push('tanstack-query-best-practices');
  if (hasI18n && deps['@icims-design-system/i18next']) {
    suggestedSkills.push('icims-i18n-translations'); // iCIMS-only skill name — see examples/icims
  } else if (hasI18n) {
    suggestedSkills.push('[CONFIRM — your-org i18n skill if any]');
  }

  const remote = tryGit(root, 'remote get-url origin');
  const bb = parseBitbucketRemote(remote);
  const defaultBranch = tryGit(root, 'symbolic-ref refs/remotes/origin/HEAD')?.replace('refs/remotes/origin/', '')
    || tryGit(root, 'branch --show-current')
    || 'develop';

  const existingContext = {
    agentsMd: fileExists(root, 'AGENTS.md'),
    cursorCommands: dirExists(root, '.cursor/commands'),
    copilotInstructions: fileExists(root, '.github/copilot-instructions.md'),
    testingDocs: fileExists(root, 'docs/testing.md'),
  };

  const scripts = pkg.scripts || {};
  const srcDirs = listTopLevelDirs(root, 'src');

  return {
    repoPath: root,
    repoName: pkg.name || path.basename(root),
    repoType,
    referenceRepo,
    language: hasTypeScript ? 'typescript' : 'javascript',
    packageManager: detectPackageManager(root),
    stack: {
      react: getMajor(deps.react),
      vite: getMajor(deps.vite),
      mui: hasMui,
      tanstackRouter: hasTanstackRouter,
      tanstackQuery: hasTanstackQuery,
      storybook: hasStorybook,
    },
    testing: {
      unit: unitTest,
      unitRunners,
      e2e: e2eTest,
      e2eTools,
      vitestConfig: fileExists(root, 'vitest.config.ts') || fileExists(root, 'vite.config.ts'),
      playwrightConfig: fileExists(root, 'playwright.config.js') || fileExists(root, 'playwright.config.ts'),
    },
    folders,
    srcTopLevel: srcDirs,
    scripts: Object.keys(scripts),
    qualityGate: {
      formatScript: detectFormatScript(Object.keys(scripts)),
      hasSonar:
        fileExists(root, 'sonar-project.properties') ||
        Object.keys(scripts).some((k) => k === 'sonar' || k.startsWith('sonar:')) ||
        fileContains(root, 'bitbucket-pipelines.yml', 'sonar') ||
        fileContains(root, 'Jenkinsfile', 'sonar'),
    },
    git: {
      remote,
      bitbucketProject: bb.project,
      bitbucketRepo: bb.repo,
      defaultBranch,
    },
    suggestedSkills,
    existingContext,
    confirm: [],
  };
}

export function resolveTemplatePack(profile) {
  const { repoType, testing } = profile;

  if (repoType === 'dc-library') {
    return testing.unit === 'vitest' ? 'dc-vitest' : 'generic-frontend';
  }
  if (repoType === 'spa') {
    if (testing.e2e === 'playwright') return 'spa-vitest-playwright';
    if (testing.e2e === 'cypress') return 'spa-vitest-cypress';
    if (testing.e2e === 'selenium') return 'spa-vitest-selenium';
    return 'spa-vitest-only';
  }
  if (testing.e2e === 'playwright') return 'spa-vitest-playwright';
  return 'generic-frontend';
}

export function enrichProfileWithPack(profile) {
  const templatePack = resolveTemplatePack(profile);
  const prBase =
    profile.repoType === 'spa'
      ? (profile.git.defaultBranch === 'master' ? 'develop' : profile.git.defaultBranch) || 'develop'
      : 'master';

  if (profile.testing.unit === 'none' && profile.testing.e2e === 'none') {
    profile.confirm.push('No test runner detected — add testing section manually');
  }
  if (profile.repoType === 'unknown') {
    profile.confirm.push('Repo type unclear — confirm dc-library vs spa vs frontend');
  }
  if (profile.git.bitbucketProject === '[CONFIRM]') {
    profile.confirm.push('Bitbucket project/repo — fill in create-pr prompt');
  }

  return {
    ...profile,
    templatePack,
    prBase,
    generatedAt: new Date().toISOString(),
  };
}
