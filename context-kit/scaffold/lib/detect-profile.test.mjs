import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { detectBuildSystem, detectProfile, resolveTemplatePack, stackDecision } from './detect-profile.mjs';

const packsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'template-packs');

function tempRepo(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-kit-detect-'));
  for (const [rel, body] of Object.entries(files)) {
    const full = path.join(root, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, body);
  }
  return root;
}

function remove(root) {
  fs.rmSync(root, { recursive: true, force: true });
}

test('a React repo stays Node when composer.json is also present', () => {
  const root = tempRepo({
    'package.json': JSON.stringify({ dependencies: { react: '18.2.0' } }),
    'composer.json': '{}\n',
  });
  try {
    const build = detectBuildSystem(root);
    assert.equal(build.primary, 'node');
    assert.equal(build.present.includes('php'), false);
    const profile = detectProfile(root);
    assert.equal(resolveTemplatePack(profile), 'generic-frontend');
  } finally {
    remove(root);
  }
});

test('a Java repo stays Java when composer.json is also present', () => {
  const root = tempRepo({
    'pom.xml': '<project><artifactId>demo</artifactId></project>\n',
    'composer.json': '{}\n',
    'package.json': '{}\n',
  });
  try {
    const build = detectBuildSystem(root);
    assert.equal(build.primary, 'maven');
    assert.equal(build.present.includes('php'), false);
    assert.equal(resolveTemplatePack(detectProfile(root)), 'java-junit');
  } finally {
    remove(root);
  }
});

test('PHP is selected only when composer.json is the stack', () => {
  const root = tempRepo({ 'composer.json': '{ "require-dev": { "phpunit/phpunit": "^10" } }\n' });
  try {
    const build = detectBuildSystem(root);
    assert.deepEqual(build, { primary: 'php', present: ['php'] });
    const profile = detectProfile(root);
    assert.equal(profile.buildSystem, 'php');
    assert.equal(profile.commands.unit, 'vendor/bin/phpunit');
    assert.equal(resolveTemplatePack(profile), 'php');
    assert.equal(stackDecision(profile).confident, true);
  } finally {
    remove(root);
  }
});

test('Python or Databricks uses python-pytest and asks when Node is also present', () => {
  const only = tempRepo({ 'databricks.yml': 'bundle:\n  name: demo\n' });
  const mixed = tempRepo({
    'package.json': JSON.stringify({ dependencies: { react: '18.2.0' } }),
    'databricks.yml': 'bundle:\n  name: demo\n',
  });
  try {
    const python = detectProfile(only);
    assert.equal(python.buildSystem, 'python');
    assert.equal(resolveTemplatePack(python), 'python-pytest');
    assert.equal(stackDecision(python).confident, true);

    const node = detectBuildSystem(mixed);
    assert.equal(node.primary, 'node');
    assert.equal(node.present.includes('python'), true);
    const decision = stackDecision(detectProfile(mixed));
    assert.equal(decision.confident, false);
    assert.equal(decision.choices.some((choice) => choice.pack === 'python-pytest'), true);
  } finally {
    remove(only);
    remove(mixed);
  }
});

test('Claude commands are the procedure, not a pointer at Cursor files', () => {
  const files = [];
  function walk(dir) {
    for (const name of fs.readdirSync(dir)) {
      const full = path.join(dir, name);
      if (fs.statSync(full).isDirectory()) walk(full);
      else if (full.includes(`${path.sep}.claude${path.sep}commands${path.sep}`) && name.endsWith('.md')) files.push(full);
    }
  }
  walk(packsRoot);
  assert.ok(files.length > 0);
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    assert.equal(text.includes('.cursor/commands/'), false, file);
    assert.match(text, /^---\r?\ndescription: .+\r?\n---/, `${file} needs a description`);
  }
});

test('a test-automation repo is qa-automation: from package.json, or from a runner config alone', async () => {
  const { enrichProfileWithPack } = await import('./detect-profile.mjs');
  const { buildTemplateVars, qaRunCommand } = await import('./generate.mjs');
  const qa = tempRepo({
    'package.json': JSON.stringify({ scripts: { 'test:stage': 'cross-env ENVIRONMENT=stage playwright test', 'rerun:failed': 'playwright test --last-failed', lint: 'eslint .' }, devDependencies: { '@playwright/test': '1.48.0', axios: '1.0.0' } }),
    'package-lock.json': '{}',
    'playwright.config.ts': "export default { testDir: './tests' /* , testDir: './old' */ };\n",
    'tests/a.spec.ts': '',
    'src/pages/LoginPage.ts': '',
  });
  const bare = tempRepo({ 'playwright.config.ts': "export default { testDir: './e2e' };\n", 'e2e/a.spec.ts': '' });
  const app = tempRepo({ 'package.json': JSON.stringify({ dependencies: { react: '18.2.0' }, devDependencies: { '@playwright/test': '1.48.0' } }), 'playwright.config.ts': '', 'src/components/A.tsx': '' });
  try {
    const p = enrichProfileWithPack(detectProfile(qa));
    assert.deepEqual([p.repoType, p.templatePack, p.testing.e2e, p.testing.testDir], ['qa-automation', 'qa-automation', 'playwright', 'tests']);
    assert.equal(stackDecision(p).confident, true, 'no question for a clear test repo');
    assert.ok(p.srcTopLevel.includes('tests') && p.srcTopLevel.includes('src/pages'));
    assert.equal(qaRunCommand(p), 'npm run test:stage', 'the repo script that runs the suite, not --last-failed');
    const vars = buildTemplateVars(p);
    assert.equal(vars.LANGUAGE_LABEL, 'Playwright + JavaScript');
    assert.match(vars.TESTING_LAYERS_TABLE, /`tests\/`/);
    const b = enrichProfileWithPack(detectProfile(bare));
    assert.deepEqual([b.templatePack, b.manifestFile], ['qa-automation', 'none']);
    assert.ok(b.confirm.some((c) => /No package\.json/.test(c)));
    assert.notEqual(enrichProfileWithPack(detectProfile(app)).templatePack, 'qa-automation', 'an app with Playwright is not a test repo');
    const sub = tempRepo({ 'package.json': JSON.stringify({ devDependencies: { '@playwright/test': '1.48.0' } }), 'ui-tests/playwright.config.ts': 'export default {};\n' });
    const cy = tempRepo({ 'package.json': JSON.stringify({ devDependencies: { cypress: '13.0.0' } }), 'cypress.config.js': 'module.exports = {};\n', 'cypress/e2e/a.cy.js': '' });
    try {
      assert.equal(enrichProfileWithPack(detectProfile(sub)).templatePack, 'qa-automation', 'suite one folder down');
      assert.deepEqual([enrichProfileWithPack(detectProfile(cy)).templatePack, detectProfile(cy).testing.e2e], ['qa-automation', 'cypress']);
    } finally {
      remove(sub);
      remove(cy);
    }
    assert.ok(fs.existsSync(path.join(packsRoot, 'qa-automation', 'AGENTS.md')));
  } finally {
    remove(qa);
    remove(bare);
    remove(app);
  }
});

test('the kit keeps a repo\'s own AGENTS.md and loads its rules from docs/ai-kit-agents.md', async () => {
  const { enrichProfileWithPack } = await import('./detect-profile.mjs');
  const { applyGeneration } = await import('./apply.mjs');
  const scaffoldRoot = path.resolve(packsRoot, '..');
  const own = tempRepo({
    'AGENTS.md': '# Our own rules\n',
    'package.json': JSON.stringify({ scripts: { test: 'playwright test' }, devDependencies: { '@playwright/test': '1.48.0' } }),
    'playwright.config.ts': "export default { testDir: './tests' };\n",
    'tests/a.spec.ts': '',
  });
  try {
    const r = applyGeneration(scaffoldRoot, enrichProfileWithPack(detectProfile(own)));
    assert.equal(r.ownAgents, true);
    assert.equal(fs.readFileSync(path.join(own, 'AGENTS.md'), 'utf8'), '# Our own rules\n', 'never overwritten');
    assert.match(fs.readFileSync(path.join(own, 'docs', 'ai-kit-agents.md'), 'utf8'), /Test automation repo/);
    assert.match(fs.readFileSync(path.join(own, 'CLAUDE.md'), 'utf8'), /@AGENTS\.md\n@docs\/ai-kit-agents\.md/);
    assert.match(fs.readFileSync(path.join(own, '.cursor', 'rules', 'ai-kit.mdc'), 'utf8'), /alwaysApply: true/);
    assert.equal(fs.existsSync(path.join(own, '.cursor', 'rules', 'components.mdc')), false, 'no UI app rules in a test repo');
  } finally {
    remove(own);
  }
});

test('a Node package that ships code is not taken as a test-only repo; the installer asks', async () => {
  const { enrichProfileWithPack, stripJsComments } = await import('./detect-profile.mjs');
  const lib = tempRepo({
    'package.json': JSON.stringify({ main: 'dist/index.js', scripts: { build: 'tsc' }, devDependencies: { '@playwright/test': '1.48.0' } }),
    'playwright.config.ts': "export default { testMatch: '**/*.spec.ts', testDir: './tests' };\n",
    'tests/a.spec.ts': '',
    'src/index.ts': '',
  });
  try {
    const p = enrichProfileWithPack(detectProfile(lib));
    assert.notEqual(p.templatePack, 'qa-automation');
    assert.equal(p.testing.testDir, 'tests', 'a quoted glob before testDir is not a comment');
    const d = stackDecision(p);
    assert.equal(d.confident, false);
    assert.ok(d.choices.some((c) => c.pack === 'qa-automation'), 'QA automation is still offered');
    assert.equal(stripJsComments("a('**/x') // c"), "a('**/x') ");
  } finally {
    remove(lib);
  }
});
