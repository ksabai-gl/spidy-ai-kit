import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const scriptsDir = path.dirname(fileURLToPath(import.meta.url));

function runNode(script, args, cwd, env = {}) {
  return spawnSync(process.execPath, [path.join(scriptsDir, script), ...args], {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, ...env },
  });
}

function git(cwd, args) {
  const result = spawnSync('git', ['-c', 'credential.helper=', '-c', 'core.askPass=', ...args], {
    cwd,
    encoding: 'utf8',
    timeout: 20_000,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'Never' },
  });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  return (result.stdout || '').trim();
}

function initRepo(cwd, branch) {
  fs.mkdirSync(cwd, { recursive: true });
  git(cwd, ['init', '-b', 'master']);
  git(cwd, ['config', 'user.email', 'kit-test@example.com']);
  git(cwd, ['config', 'user.name', 'kit-test']);
  fs.writeFileSync(path.join(cwd, 'README.md'), 'base\n');
  git(cwd, ['add', 'README.md']);
  git(cwd, ['commit', '-m', 'base']);
  git(cwd, ['checkout', '-b', branch]);
}

test('help prints the command list', () => {
  const result = runNode('run-help.mjs', [], os.tmpdir());
  assert.equal(result.status, 0);
  assert.match(result.stdout, /\/analyze-ticket/);
  assert.match(result.stdout, /\/commit/);
});

test('help exits 1 for an unknown command', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'help-'));
  const result = runNode('run-help.mjs', ['not-a-command'], cwd);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /No command file/);
});

test('code review scan flags Playwright checks that always pass', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'review-pw-'));
  initRepo(cwd, 'feature/ATS-31-ui');
  fs.mkdirSync(path.join(cwd, 'ui-tests'), { recursive: true });
  fs.writeFileSync(path.join(cwd, 'ui-tests', 'jobs.spec.ts'), [
    "import { test, expect } from '@playwright/test';",
    "test('jobs', async ({ page }) => {",
    "  expect(page.getByRole('heading')).toBeVisible();",
    "  expect(page.locator('#save')).toBeTruthy();",
    "  expect(await page.getByText('Saved').isVisible()).toBe(true);",
    "  if (await page.getByText('Error').isVisible()) { throw new Error('x'); }",
    "  await expect(page.getByRole('row')).toHaveCount(3);",
    "});",
    "test.fixme('later', async () => {});",
  ].join('\n') + '\n');
  fs.mkdirSync(path.join(cwd, 'src'), { recursive: true });
  fs.writeFileSync(path.join(cwd, 'src', 'Button.test.tsx'), "it('shows', () => { expect(screen.getByRole('button')).toBeVisible(); });\n");

  const scan = runNode('code-review-scan.mjs', [], cwd);
  assert.equal(scan.status, 0, scan.stderr || scan.stdout);
  const json = JSON.parse(fs.readFileSync(path.join(cwd, '.cursor', 'last-run', 'code-review-scan.json'), 'utf8'));
  const rules = json.findings.map((f) => `${f.location.replace(/\\/g, '/')} ${f.rule}`);
  assert.ok(rules.includes('ui-tests/jobs.spec.ts:3 unawaited-assertion'), rules.join('\n'));
  assert.ok(rules.includes('ui-tests/jobs.spec.ts:4 always-true-assertion'), rules.join('\n'));
  assert.ok(rules.includes('ui-tests/jobs.spec.ts:5 non-retrying-assertion'), rules.join('\n'));
  assert.ok(rules.includes('ui-tests/jobs.spec.ts:6 conditional-assertion'), rules.join('\n'));
  assert.ok(rules.includes('ui-tests/jobs.spec.ts:9 skipped-or-only-test'), rules.join('\n'));
  assert.ok(!rules.some((r) => r.startsWith('ui-tests/jobs.spec.ts:7 ')), 'awaited web-first check is fine');
  assert.ok(!rules.some((r) => r.includes('Button.test.tsx')), 'Testing Library unit test is not Playwright');
  assert.match(scan.stdout, /\| Automation \| Playwright checks can fail/);
});

test('common code review scan flags a secret and a weak test', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'review-'));
  initRepo(cwd, 'feature/ATS-30-review');
  fs.writeFileSync(path.join(cwd, 'App.java'), 'class App { String password = "supersecretvalue"; }\n');
  fs.writeFileSync(path.join(cwd, 'test_app.py'), 'def test_ok():\n    assert true\n');
  fs.mkdirSync(path.join(cwd, 'src', 'components'), { recursive: true });
  fs.writeFileSync(path.join(cwd, 'src', 'components', 'Button.tsx'), 'export const View = () => <div dangerouslySetInnerHTML={{ __html: name }} />;\n');
  fs.mkdirSync(path.join(cwd, 'e2e'), { recursive: true });
  fs.writeFileSync(path.join(cwd, 'e2e', 'login.spec.ts'), 'await page.waitForTimeout(1000);\n');
  fs.mkdirSync(path.join(cwd, 'tests', 'api'), { recursive: true });
  fs.writeFileSync(path.join(cwd, 'tests', 'api', 'users.api.test.ts'), 'it.skip("live", () => {});\n');
  fs.mkdirSync(path.join(cwd, 'shared'), { recursive: true });
  fs.writeFileSync(path.join(cwd, 'shared', 'auth.js'), 'export const name = "auth";\n');

  const scan = runNode('code-review-scan.mjs', [], cwd);
  assert.equal(scan.status, 0, scan.stderr || scan.stdout);
  assert.match(scan.stdout, /Critical/);
  assert.match(scan.stdout, /DO NOT MERGE/);
  assert.match(scan.stdout, /weak-test/);
  assert.match(scan.stdout, /shared\/auth\.js|shared\\auth\.js/);
  assert.match(scan.stdout, /\| Frontend \| No unsafe HTML/);
  assert.match(scan.stdout, /\| Backend \| No debug print/);
  assert.match(scan.stdout, /\| Automation \| No fixed sleep/);
  assert.match(scan.stdout, /\| API testing \| No skipped API test/);
  assert.doesNotMatch(scan.stdout, /klearcom/i);
  assert.match(fs.readFileSync(path.join(cwd, '.cursor', 'last-run', 'code-review-scan.json'), 'utf8'), /REDACTED/);

  const report = runNode('code-review-report.mjs', ['--markdown-only'], cwd);
  assert.equal(report.status, 0, report.stderr || report.stdout);
  assert.match(fs.readFileSync(path.join(cwd, 'docs', 'reports', 'code-review.md'), 'utf8'), /## Checklist/);
});

test('final report chat is short and yes writes markdown without a model', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'report-'));
  fs.mkdirSync(path.join(cwd, 'docs', 'reports'), { recursive: true });
  fs.writeFileSync(
    path.join(cwd, 'docs', 'reports', 'FLAI-1-plan.md'),
    'Plan: Add the import response.\n\n| File | Action | Change |\n|---|---|---|\n| src/util.ts | new | Map the rows |\n',
  );
  const chat = runNode('run-final-report.mjs', [], cwd);
  assert.equal(chat.status, 0);
  assert.match(chat.stdout, /FLAI-1/);
  assert.match(chat.stdout, /Reply yes to create the PDF/);
  assert.match(chat.stdout, /Next: \/commit/);
  assert.equal(fs.existsSync(path.join(cwd, 'docs', 'reports', 'FLAI-1-final-report.md')), false);

  const saved = runNode('run-final-report.mjs', ['--markdown-only'], cwd);
  assert.equal(saved.status, 0, saved.stderr || saved.stdout);
  const md = fs.readFileSync(path.join(cwd, 'docs', 'reports', 'FLAI-1-final-report.md'), 'utf8');
  assert.match(md, /## Quality gate/);
  assert.match(md, /## Tokens/);
  assert.match(md, /src\/util\.ts/);
  assert.equal(fs.existsSync(path.join(cwd, 'docs', 'reports', 'FLAI-1-final-report.pdf')), false);
});

test('commit preview leaves secrets unstaged and --apply commits the safe file', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'commit-'));
  initRepo(cwd, 'feature/ATS-9-widget');
  fs.mkdirSync(path.join(cwd, 'src'), { recursive: true });
  fs.writeFileSync(path.join(cwd, 'src', 'app.ts'), 'export const n = 1;\n');
  fs.writeFileSync(path.join(cwd, '.env'), 'TOKEN=secret\n');

  const preview = runNode('run-commit.mjs', [], cwd);
  assert.equal(preview.status, 0);
  assert.match(preview.stdout, /src\/app\.ts|src\\app\.ts/);
  assert.match(preview.stdout, /secret/);
  assert.match(preview.stdout, /Preview only/);
  assert.equal(git(cwd, ['status', '--porcelain']).includes('.env'), true);

  const apply = runNode('run-commit.mjs', ['--apply'], cwd);
  assert.equal(apply.status, 0, apply.stderr || apply.stdout);
  assert.match(git(cwd, ['log', '-1', '--format=%s']), /feat\(ATS-9\):/);
  const tracked = git(cwd, ['ls-files']);
  assert.match(tracked, /src\/app\.ts|src\\app\.ts/);
  assert.doesNotMatch(tracked, /\.env/);
});

test('commit preview fails lint and does not commit', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'commit-lint-'));
  initRepo(cwd, 'feature/ATS-11-lint');
  fs.writeFileSync(path.join(cwd, 'src.ts'), 'export const n = 1;\n');
  fs.writeFileSync(
    path.join(cwd, 'package.json'),
    JSON.stringify({ scripts: { lint: 'node -e "process.exit(1)"' } }),
  );

  const preview = runNode('run-commit.mjs', [], cwd);
  assert.equal(preview.status, 1);
  assert.match(`${preview.stdout}${preview.stderr}`, /lint/);
  assert.match(preview.stdout, /Will commit/);
  assert.match(preview.stdout, /src\.ts/);

  const apply = runNode('run-commit.mjs', ['--apply'], cwd);
  assert.equal(apply.status, 1);
  assert.equal(git(cwd, ['log', '-1', '--format=%s']), 'base');
});

test('commit runs passing lint and format:check, then commits only the ticket file', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'commit-ok-'));
  initRepo(cwd, 'feature/ATS-12-fmt');
  fs.writeFileSync(path.join(cwd, 'src.ts'), 'export const n = 1;\n');
  fs.writeFileSync(path.join(cwd, 'AGENTS.md'), 'kit\n');
  fs.writeFileSync(
    path.join(cwd, 'package.json'),
    JSON.stringify({
      scripts: {
        lint: 'node -e "process.exit(0)"',
        'format:check': 'node -e "process.exit(0)"',
      },
    }),
  );

  const preview = runNode('run-commit.mjs', [], cwd);
  assert.equal(preview.status, 0, preview.stderr || preview.stdout);
  assert.match(preview.stdout, /lint[\s\S]*pass/i);
  assert.match(preview.stdout, /format[\s\S]*pass/i);
  assert.match(preview.stdout, /Will commit/);
  assert.match(preview.stdout, /Will leave out/);
  assert.match(preview.stdout, /AGENTS\.md/);

  const apply = runNode('run-commit.mjs', ['--apply'], cwd);
  assert.equal(apply.status, 0, apply.stderr || apply.stdout);
  const tracked = git(cwd, ['ls-files']);
  assert.match(tracked, /src\.ts/);
  assert.doesNotMatch(tracked, /AGENTS\.md/);
});

test('commit names an install command when lint and format scripts are missing and still commits on yes', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'commit-missing-'));
  initRepo(cwd, 'feature/ATS-13-tools');
  fs.writeFileSync(path.join(cwd, 'src.ts'), 'export const n = 1;\n');
  fs.writeFileSync(path.join(cwd, 'package.json'), '{}\n');

  const preview = runNode('run-commit.mjs', [], cwd);
  assert.equal(preview.status, 0, preview.stderr || preview.stdout);
  assert.match(preview.stdout, /skipped/);
  assert.match(preview.stdout, /npm install -D eslint prettier/);
  assert.match(preview.stdout, /or skip/i);

  const apply = runNode('run-commit.mjs', ['--apply'], cwd);
  assert.equal(apply.status, 0, apply.stderr || apply.stdout);
  assert.match(git(cwd, ['log', '-1', '--format=%s']), /ATS-13/);
});

test('commit preview fails typecheck and does not commit', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'commit-types-'));
  initRepo(cwd, 'feature/ATS-15-types');
  fs.writeFileSync(path.join(cwd, 'src.ts'), 'export const n = 1;\n');
  fs.writeFileSync(
    path.join(cwd, 'package.json'),
    JSON.stringify({
      scripts: {
        lint: 'node -e "process.exit(0)"',
        'format:check': 'node -e "process.exit(0)"',
        typecheck: 'node -e "process.exit(1)"',
      },
    }),
  );

  const preview = runNode('run-commit.mjs', [], cwd);
  assert.equal(preview.status, 1);
  assert.match(preview.stdout, /typecheck[\s\S]*fail/);

  const apply = runNode('run-commit.mjs', ['--apply'], cwd);
  assert.equal(apply.status, 1);
  assert.equal(git(cwd, ['log', '-1', '--format=%s']), 'base');
});

test('commit names a typescript install command when typecheck is missing and still commits on yes', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'commit-notypes-'));
  initRepo(cwd, 'feature/ATS-16-notypes');
  fs.writeFileSync(path.join(cwd, 'src.ts'), 'export const n = 1;\n');
  fs.writeFileSync(
    path.join(cwd, 'package.json'),
    JSON.stringify({
      scripts: {
        lint: 'node -e "process.exit(0)"',
        'format:check': 'node -e "process.exit(0)"',
      },
    }),
  );

  const preview = runNode('run-commit.mjs', [], cwd);
  assert.equal(preview.status, 0, preview.stderr || preview.stdout);
  assert.match(preview.stdout, /typecheck[\s\S]*skipped/);
  assert.match(preview.stdout, /npm install -D typescript/);
  assert.match(preview.stdout, /or skip/i);

  const apply = runNode('run-commit.mjs', ['--apply'], cwd);
  assert.equal(apply.status, 0, apply.stderr || apply.stdout);
  assert.match(git(cwd, ['log', '-1', '--format=%s']), /ATS-16/);
});

test('push preview refuses a kit file and --apply pushes a clean feature branch', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'push-'));
  const remote = path.join(root, 'remote.git');
  const cwd = path.join(root, 'repo');
  git(root, ['init', '--bare', remote]);
  initRepo(cwd, 'feature/ATS-4-push');
  git(cwd, ['remote', 'add', 'origin', remote]);
  fs.writeFileSync(path.join(cwd, 'src.txt'), 'ticket\n');
  git(cwd, ['add', 'src.txt']);
  git(cwd, ['commit', '-m', 'feat(ATS-4): add src']);

  const preview = runNode('run-push.mjs', [], cwd);
  assert.equal(preview.status, 0, preview.stderr || preview.stdout);
  assert.match(preview.stdout, /Preview only/);
  const before = spawnSync('git', ['rev-parse', '--verify', 'feature/ATS-4-push'], { cwd: remote, encoding: 'utf8' });
  assert.notEqual(before.status, 0);

  const apply = runNode('run-push.mjs', ['--apply'], cwd);
  assert.equal(apply.status, 0, apply.stderr || apply.stdout);
  assert.match(git(remote, ['log', '-1', '--format=%s', 'feature/ATS-4-push']), /feat\(ATS-4\): add src/);

  fs.mkdirSync(path.join(cwd, '.cursor'), { recursive: true });
  fs.writeFileSync(path.join(cwd, '.cursor', 'hooks.json'), '{}\n');
  git(cwd, ['add', '.cursor/hooks.json']);
  git(cwd, ['commit', '-m', 'chore: kit']);
  const blocked = runNode('run-push.mjs', ['--apply'], cwd);
  assert.equal(blocked.status, 1);
  assert.match(`${blocked.stdout}${blocked.stderr}`, /Refusing to push/);
});

test('create-pr preview does not call Bitbucket and --apply stops without a token', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-'));
  initRepo(cwd, 'feature/ATS-3-pr');
  const preview = runNode('run-create-pr.mjs', [], cwd, {
    BITBUCKET_TOKEN: '',
    BITBUCKET_PROJECT: '',
    BITBUCKET_REPO: '',
  });
  assert.equal(preview.status, 0, preview.stderr || preview.stdout);
  assert.match(preview.stdout, /Preview only/);
  assert.match(preview.stdout, /On origin: no/);

  git(cwd, ['remote', 'add', 'origin', cwd]);
  git(cwd, ['update-ref', 'refs/remotes/origin/feature/ATS-3-pr', 'HEAD']);
  git(cwd, ['branch', '--set-upstream-to', 'origin/feature/ATS-3-pr']);
  const applyNoToken = runNode('run-create-pr.mjs', ['--apply'], cwd, {
    BITBUCKET_HOST: '',
    BITBUCKET_TOKEN: '',
    BITBUCKET_PROJECT: '',
    BITBUCKET_REPO: '',
  });
  assert.equal(applyNoToken.status, 1);
  assert.match(`${applyNoToken.stdout}${applyNoToken.stderr}`, /BITBUCKET_TOKEN/);

  // Token set but origin is not a Bitbucket URL → cannot resolve project/repo
  const applyBadRemote = runNode('run-create-pr.mjs', ['--apply'], cwd, {
    BITBUCKET_HOST: '',
    BITBUCKET_TOKEN: 'test-token',
    BITBUCKET_PROJECT: '',
    BITBUCKET_REPO: '',
  });
  assert.equal(applyBadRemote.status, 1);
  assert.match(`${applyBadRemote.stdout}${applyBadRemote.stderr}`, /host\/project\/repo|git remote/i);
});

test('create-pr preview uses GitHub when origin is GitHub', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-gh-'));
  initRepo(cwd, 'feature/ATS-5-pr');
  git(cwd, ['remote', 'add', 'origin', 'https://github.com/icims-product/ai-kit.git']);
  git(cwd, ['update-ref', 'refs/remotes/origin/feature/ATS-5-pr', 'HEAD']);
  git(cwd, ['branch', '--set-upstream-to', 'origin/feature/ATS-5-pr']);
  const preview = runNode('run-create-pr.mjs', [], cwd, {
    GITHUB_TOKEN: '',
    GITHUB_PERSONAL_ACCESS_TOKEN: '',
    BITBUCKET_TOKEN: 'unused',
  });
  assert.equal(preview.status, 0, preview.stderr || preview.stdout);
  assert.match(preview.stdout, /Host: GitHub/);
  assert.match(preview.stdout, /icims-product\/ai-kit/);
  assert.match(preview.stdout, /Preview only/);

  const apply = runNode('run-create-pr.mjs', ['--apply'], cwd, {
    GITHUB_TOKEN: '',
    GITHUB_PERSONAL_ACCESS_TOKEN: '',
    BITBUCKET_TOKEN: 'unused',
  });
  assert.equal(apply.status, 1);
  assert.match(`${apply.stdout}${apply.stderr}`, /GITHUB_TOKEN/);
});

test('create-pr resolves project/repo from Bitbucket origin when env omitted', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-remote-'));
  initRepo(cwd, 'feature/ATS-4-pr');
  git(cwd, [
    'remote',
    'add',
    'origin',
    'ssh://git@bb.example.com:7999/scm/demo/sample-app.git',
  ]);
  git(cwd, ['update-ref', 'refs/remotes/origin/feature/ATS-4-pr', 'HEAD']);
  git(cwd, ['branch', '--set-upstream-to', 'origin/feature/ATS-4-pr']);
  const preview = runNode('run-create-pr.mjs', [], cwd, {
    BITBUCKET_TOKEN: 'test-token',
    BITBUCKET_HOST: '',
    BITBUCKET_PROJECT: '',
    BITBUCKET_REPO: '',
  });
  assert.equal(preview.status, 0, preview.stderr || preview.stdout);
  assert.match(preview.stdout, /https:\/\/bb\.example\.com/);
  assert.match(preview.stdout, /DEMO/);
  assert.match(preview.stdout, /sample-app/);
});

test('sync preview prints the scaffold command and --apply runs it', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sync-'));
  const kit = path.join(root, 'kit');
  const repo = path.join(root, 'repo');
  const scaffold = path.join(kit, 'context-kit', 'scaffold');
  fs.mkdirSync(scaffold, { recursive: true });
  fs.mkdirSync(repo, { recursive: true });
  const marker = path.join(repo, 'SYNCED');
  fs.writeFileSync(
    path.join(scaffold, 'scaffold-ai-context.mjs'),
    `import fs from 'node:fs'; fs.writeFileSync(${JSON.stringify(marker)}, 'ok');\n`,
  );

  const preview = runNode('run-sync-context.mjs', ['--kit', kit], repo);
  assert.equal(preview.status, 0, preview.stderr || preview.stdout);
  assert.match(preview.stdout, /scaffold-ai-context\.mjs/);
  assert.equal(fs.existsSync(marker), false);

  const apply = runNode('run-sync-context.mjs', ['--kit', kit, '--apply'], repo);
  assert.equal(apply.status, 0, apply.stderr || apply.stdout);
  assert.equal(fs.readFileSync(marker, 'utf8'), 'ok');
});

test('sync auto-resolves a single sibling kit folder with no --kit flag', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sync-onesib-'));
  const kit = path.join(root, 'kit');
  const repo = path.join(root, 'repo');
  const scaffold = path.join(kit, 'context-kit', 'scaffold');
  fs.mkdirSync(scaffold, { recursive: true });
  fs.mkdirSync(repo, { recursive: true });
  fs.writeFileSync(path.join(scaffold, 'scaffold-ai-context.mjs'), '// noop\n');

  // No --kit, no AI_KIT_PATH — must fall back to the sibling scan and find exactly one.
  const preview = runNode('run-sync-context.mjs', [], repo, { AI_KIT_PATH: '' });
  assert.equal(preview.status, 0, preview.stderr || preview.stdout);
  assert.match(preview.stdout, new RegExp(`Kit: ${kit.replace(/\\/g, '\\\\')}`));
});

test('sync refuses to guess when 2+ sibling kit folders exist with no --kit flag', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sync-ambig-'));
  const kitA = path.join(root, 'kit-a');
  const kitB = path.join(root, 'kit-b');
  const repo = path.join(root, 'repo');
  for (const kit of [kitA, kitB]) {
    const scaffold = path.join(kit, 'context-kit', 'scaffold');
    fs.mkdirSync(scaffold, { recursive: true });
    fs.writeFileSync(path.join(scaffold, 'scaffold-ai-context.mjs'), '// noop\n');
  }
  fs.mkdirSync(repo, { recursive: true });

  const preview = runNode('run-sync-context.mjs', [], repo, { AI_KIT_PATH: '' });
  assert.notEqual(preview.status, 0);
  assert.match(preview.stderr, /refusing to guess/i);
  assert.match(preview.stderr, new RegExp(kitA.replace(/\\/g, '\\\\')));
  assert.match(preview.stderr, new RegExp(kitB.replace(/\\/g, '\\\\')));
  assert.match(preview.stderr, /--kit/);

  // Passing --kit explicitly must still resolve cleanly despite the ambiguity.
  const withKit = runNode('run-sync-context.mjs', ['--kit', kitA], repo, { AI_KIT_PATH: '' });
  assert.equal(withKit.status, 0, withKit.stderr || withKit.stdout);
});

test('sync-context-all refuses to guess when 2+ sibling kit folders exist', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'syncall-ambig-'));
  const kitA = path.join(root, 'kit-a');
  const kitB = path.join(root, 'kit-b');
  for (const kit of [kitA, kitB]) {
    const scaffold = path.join(kit, 'context-kit', 'scaffold');
    fs.mkdirSync(scaffold, { recursive: true });
    fs.writeFileSync(path.join(scaffold, 'scaffold-ai-context.mjs'), '// noop\n');
  }
  const cwd = path.join(root, 'somewhere');
  fs.mkdirSync(cwd, { recursive: true });

  const preview = runNode('run-sync-context-all.mjs', [], cwd, { AI_KIT_PATH: '' });
  assert.notEqual(preview.status, 0);
  assert.match(preview.stderr, /refusing to guess/i);
});

test('setup-context refuses to guess when 2+ sibling kit folders exist', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'setup-ambig-'));
  const kitA = path.join(root, 'kit-a');
  const kitB = path.join(root, 'kit-b');
  const repo = path.join(root, 'repo');
  for (const kit of [kitA, kitB]) {
    const scaffold = path.join(kit, 'context-kit', 'scaffold');
    fs.mkdirSync(scaffold, { recursive: true });
    fs.writeFileSync(path.join(scaffold, 'scaffold-ai-context.mjs'), '// noop\n');
  }
  fs.mkdirSync(repo, { recursive: true });

  const preview = runNode('run-setup-context.mjs', ['--repo', repo], repo, { AI_KIT_PATH: '' });
  assert.notEqual(preview.status, 0);
  assert.match(preview.stderr, /refusing to guess/i);
});

test('setup preview lists missing kit files and --apply runs the scaffold', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'setup-'));
  const kit = path.join(root, 'kit');
  const repo = path.join(root, 'repo');
  const scaffold = path.join(kit, 'context-kit', 'scaffold');
  fs.mkdirSync(scaffold, { recursive: true });
  fs.mkdirSync(repo, { recursive: true });
  const marker = path.join(repo, 'SETUP');
  fs.writeFileSync(
    path.join(scaffold, 'scaffold-ai-context.mjs'),
    `import fs from 'node:fs'; fs.writeFileSync(${JSON.stringify(marker)}, 'ok');\n`,
  );

  const preview = runNode('run-setup-context.mjs', ['--kit', kit, '--repo', repo], repo);
  assert.equal(preview.status, 0, preview.stderr || preview.stdout);
  assert.match(preview.stdout, /AGENTS\.md/);
  assert.match(preview.stdout, /missing/);
  assert.match(preview.stdout, /run-setup-context\.mjs/);
  assert.equal(fs.existsSync(marker), false);

  const apply = runNode('run-setup-context.mjs', ['--kit', kit, '--repo', repo, '--apply'], repo);
  assert.equal(apply.status, 0, apply.stderr || apply.stdout);
  assert.equal(fs.readFileSync(marker, 'utf8'), 'ok');
});

test('setup without --repo lists child repos under the root', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'setup-root-'));
  const kit = path.join(root, 'ai-kit');
  const spa = path.join(root, 'person-spa');
  const scaffold = path.join(kit, 'context-kit', 'scaffold');
  fs.mkdirSync(scaffold, { recursive: true });
  fs.mkdirSync(spa, { recursive: true });
  fs.writeFileSync(path.join(spa, 'package.json'), '{}\n');
  fs.writeFileSync(path.join(scaffold, 'scaffold-ai-context.mjs'), 'console.log("ok");\n');

  const preview = runNode('run-setup-context.mjs', ['--kit', kit, '--root', root], spa);
  assert.equal(preview.status, 0, preview.stderr || preview.stdout);
  assert.match(preview.stdout, /person-spa/);
  assert.match(preview.stdout, /install/);
  assert.match(preview.stdout, /--root/);
});

test('sync-all preview updates a kit repo and skips the rest', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sync-all-'));
  const kit = path.join(root, 'ai-kit');
  const spa = path.join(root, 'person-spa');
  const bare = path.join(root, 'person-dc');
  const notes = path.join(root, 'notes');
  const scaffold = path.join(kit, 'context-kit', 'scaffold');
  fs.mkdirSync(scaffold, { recursive: true });
  fs.mkdirSync(path.join(spa, '.cursor', 'commands'), { recursive: true });
  fs.mkdirSync(bare, { recursive: true });
  fs.mkdirSync(notes, { recursive: true });
  fs.writeFileSync(path.join(spa, 'package.json'), '{}\n');
  fs.writeFileSync(path.join(spa, '.cursor', 'commands', 'help.md'), 'help\n');
  fs.writeFileSync(path.join(bare, 'package.json'), '{}\n');
  fs.writeFileSync(path.join(notes, 'readme.txt'), 'docs\n');
  const marker = path.join(spa, 'ALL');
  fs.writeFileSync(
    path.join(scaffold, 'scaffold-ai-context.mjs'),
    [
      "import fs from 'node:fs';",
      "import path from 'node:path';",
      "const repo = process.argv[process.argv.indexOf('--repo') + 1];",
      "fs.writeFileSync(path.join(repo, 'ALL'), 'ok');",
      '',
    ].join('\n'),
  );

  const preview = runNode('run-sync-context-all.mjs', ['--kit', kit, '--root', root], spa);
  assert.equal(preview.status, 0, preview.stderr || preview.stdout);
  assert.match(preview.stdout, /person-spa/);
  assert.match(preview.stdout, /update/);
  assert.match(preview.stdout, /skip/);
  assert.doesNotMatch(preview.stdout, /Will update[\s\S]*person-dc/);
  assert.equal(fs.existsSync(marker), false);

  const apply = runNode('run-sync-context-all.mjs', ['--kit', kit, '--root', root, '--apply'], spa);
  assert.equal(apply.status, 0, apply.stderr || apply.stdout);
  assert.equal(fs.readFileSync(marker, 'utf8'), 'ok');
  assert.equal(fs.existsSync(path.join(bare, 'ALL')), false);
});

test('quality gate names the install command when lint and format scripts are missing', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-missing-'));
  initRepo(cwd, 'feature/ATS-14-gate');
  fs.writeFileSync(path.join(cwd, 'src.ts'), 'export const n = 1;\n');
  fs.writeFileSync(path.join(cwd, 'package.json'), '{}\n');

  const result = runNode('run-quality-gate.mjs', ['--skip-audit'], cwd);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /skipped/);
  assert.match(result.stdout, /npm install -D eslint prettier/);
  assert.match(result.stdout, /does not install/);
});

test('quality gate fails when typecheck fails', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-types-'));
  initRepo(cwd, 'feature/ATS-17-types');
  fs.writeFileSync(path.join(cwd, 'src.ts'), 'export const n = 1;\n');
  fs.writeFileSync(
    path.join(cwd, 'package.json'),
    JSON.stringify({
      scripts: {
        lint: 'node -e "process.exit(0)"',
        typecheck: 'node -e "process.exit(1)"',
      },
    }),
  );

  const result = runNode('run-quality-gate.mjs', ['--skip-audit'], cwd);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /typecheck[\s\S]*fail/);
});

test('quality gate names the typescript install command when typecheck is missing', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-notypes-'));
  initRepo(cwd, 'feature/ATS-18-notypes');
  fs.writeFileSync(path.join(cwd, 'src.ts'), 'export const n = 1;\n');
  fs.writeFileSync(
    path.join(cwd, 'package.json'),
    JSON.stringify({ scripts: { lint: 'node -e "process.exit(0)"' } }),
  );

  const result = runNode('run-quality-gate.mjs', ['--skip-audit'], cwd);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /typecheck[\s\S]*skipped/);
  assert.match(result.stdout, /npm install -D typescript/);
  assert.match(result.stdout, /does not install/);
});

test('commit does not ask for typescript when the repo has no TypeScript', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'commit-js-'));
  initRepo(cwd, 'feature/ATS-19-js');
  fs.writeFileSync(path.join(cwd, 'index.js'), 'module.exports = 1;\n');
  fs.writeFileSync(path.join(cwd, 'package.json'), '{}\n');

  const preview = runNode('run-commit.mjs', [], cwd);
  assert.equal(preview.status, 0, preview.stderr || preview.stdout);
  assert.match(preview.stdout, /npm install -D eslint prettier/);
  assert.doesNotMatch(preview.stdout, /typescript/);
});

test('commit plans a Java check from pom.xml and does not ask for typescript', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'commit-java-'));
  initRepo(cwd, 'feature/ATS-20-java');
  fs.mkdirSync(path.join(cwd, 'src', 'main', 'java'), { recursive: true });
  fs.writeFileSync(path.join(cwd, 'pom.xml'), '<project></project>\n');
  fs.writeFileSync(path.join(cwd, 'src', 'main', 'java', 'App.java'), 'class App {}\n');

  const preview = runNode('run-commit.mjs', [], cwd, { AI_KIT_PLAN_ONLY: '1' });
  assert.equal(preview.status, 0, preview.stderr || preview.stdout);
  assert.match(preview.stdout, /mvn/);
  assert.doesNotMatch(preview.stdout, /typescript/);
  assert.doesNotMatch(preview.stdout, /no package\.json/);
});

test('commit names a Python install command when no Python linter is declared', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'commit-py-'));
  initRepo(cwd, 'feature/ATS-21-py');
  fs.writeFileSync(path.join(cwd, 'pyproject.toml'), '[project]\nname = "demo"\n');
  fs.writeFileSync(path.join(cwd, 'main.py'), 'print(1)\n');

  const preview = runNode('run-commit.mjs', [], cwd, { AI_KIT_PLAN_ONLY: '1' });
  assert.equal(preview.status, 0, preview.stderr || preview.stdout);
  assert.match(preview.stdout, /pip install ruff/);
  assert.doesNotMatch(preview.stdout, /typescript/);
});

test('quality gate runs typecheck for a JavaScript change when that script exists', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-js-'));
  initRepo(cwd, 'feature/ATS-22-js');
  fs.writeFileSync(path.join(cwd, 'index.js'), 'module.exports = 1;\n');
  fs.writeFileSync(
    path.join(cwd, 'package.json'),
    JSON.stringify({
      scripts: {
        lint: 'node -e "process.exit(0)"',
        typecheck: 'node -e "process.exit(1)"',
      },
    }),
  );

  const result = runNode('run-quality-gate.mjs', ['--skip-audit'], cwd);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /typecheck[\s\S]*fail/);
});

test('quality gate plans checks from a non-node manifest', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-go-'));
  initRepo(cwd, 'feature/ATS-23-go');
  fs.writeFileSync(path.join(cwd, 'go.mod'), 'module example.com/demo\n\ngo 1.22\n');
  fs.writeFileSync(path.join(cwd, 'main.go'), 'package main\nfunc main() {}\n');

  const result = runNode('run-quality-gate.mjs', ['--skip-audit'], cwd, { AI_KIT_PLAN_ONLY: '1' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /go vet/);
  assert.doesNotMatch(result.stdout, /typescript/);
  assert.doesNotMatch(result.stdout, /Use Maven\/Gradle/);
});

test('help advanced prints the step commands', () => {
  const result = runNode('run-help.mjs', ['advanced'], os.tmpdir());
  assert.equal(result.status, 0);
  assert.match(result.stdout, /\/generate-code/);
});

test('help lists the daily agent commands', () => {
  const result = runNode('run-help.mjs', [], os.tmpdir());
  assert.match(result.stdout, /\/ticket/);
  assert.match(result.stdout, /\/check/);
  assert.match(result.stdout, /\/ship/);
  assert.match(result.stdout, /\/qa/);
});

test('regression selection picks the test that uses a changed file', async () => {
  const { selectTests } = await import('./select-affected-tests.mjs');
  const texts = {
    'src/cart.test.ts': "import { total } from './cart';",
    'src/user.test.ts': "import { name } from './user';",
    'src/index.test.ts': "import x from './index';",
  };
  const { picked, uncovered } = selectTests(['src/cart.ts', 'src/orphan.ts'], Object.keys(texts), (f) => texts[f]);
  assert.ok(picked.has('src/cart.test.ts'));
  assert.ok(!picked.has('src/user.test.ts'));
  assert.deepEqual(uncovered, ['src/orphan.ts']);
});

test('regression preview in a repo with no changes selects nothing', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'reg-'));
  initRepo(cwd, 'feature/ATS-40-reg');
  const result = runNode('select-affected-tests.mjs', [], cwd);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /No changed files/);
});

test('cd tests list only post-deploy scripts by default and always refuse a non-test URL', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'cd-'));
  fs.writeFileSync(path.join(cwd, 'package.json'), JSON.stringify({ scripts: { 'test:smoke': 'echo smoke', 'test:api': 'echo api', 'test:e2e': 'echo e2e', 'test:watch': 'x', build: 'x' } }));
  const listed = runNode('run-cd-tests.mjs', [], cwd);
  assert.equal(listed.status, 0);
  assert.match(listed.stdout, /test:smoke/);
  assert.doesNotMatch(listed.stdout, /test:api/);
  assert.doesNotMatch(listed.stdout, /test:e2e/);
  assert.doesNotMatch(listed.stdout, /test:watch/);
  const refused = runNode('run-cd-tests.mjs', ['--apply', '--env', 'https://app.example.com'], cwd);
  assert.equal(refused.status, 1);
  assert.match(refused.stdout, /Refused/);
  const noOverride = runNode('run-cd-tests.mjs', ['--apply', '--env', 'https://app.example.com', '--allow-prod'], cwd);
  assert.equal(noOverride.status, 1);
  assert.match(noOverride.stdout, /Refused/);
  const unknown = runNode('run-cd-tests.mjs', ['--apply', '--env', 'https://qa.example.test', '--suite', 'nope'], cwd);
  assert.equal(unknown.status, 1);
  assert.match(unknown.stdout, /Unknown suite/);
});

test('cd stage preview is N/A without a CI file and shown for a Jenkinsfile', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'cd-stage-'));
  assert.match(runNode('run-cd-tests.mjs', ['--stage'], cwd).stdout, /N\/A/);
  fs.writeFileSync(path.join(cwd, 'Jenkinsfile'), 'pipeline {}\n');
  const shown = runNode('run-cd-tests.mjs', ['--stage'], cwd);
  assert.match(shown.stdout, /stage\('CD tests'\)/);
  assert.equal(fs.readFileSync(path.join(cwd, 'Jenkinsfile'), 'utf8'), 'pipeline {}\n');
});

test('qa report says not run when no script ran', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-report-'));
  const result = runNode('run-qa-report.mjs', ['--ticket', 'ATS-9'], cwd);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /not run/);
  assert.match(result.stdout, /nothing run yet/);
});

test('check reads Critical counts from the last scan', async () => {
  const { readScanCounts } = await import('./run-check.mjs');
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'check-'));
  fs.mkdirSync(path.join(cwd, '.cursor', 'last-run'), { recursive: true });
  fs.writeFileSync(path.join(cwd, '.cursor', 'last-run', 'code-review-scan.json'), JSON.stringify({ findings: [{ severity: 'Critical' }, { severity: 'High' }], score: { total: 50, target: 85 }, merge: { mergeRecommendation: 'DO NOT MERGE' } }));
  const r = readScanCounts(cwd);
  assert.equal(r.counts.Critical, 1);
  assert.equal(r.counts.High, 1);
  assert.equal(r.score, 50);
});

test('cd env maps the URL to the names the repo reads', async () => {
  const { cdEnv } = await import('./run-cd-tests.mjs');
  const env = cdEnv('https://qa1.example.test:8443/', { cd: { env: { HOST: '{origin}', SERVER_PORT: '{port}' } } });
  assert.equal(env.HOST, 'https://qa1.example.test');
  assert.equal(env.SERVER_PORT, '8443');
  assert.equal(env.BASE_URL, 'https://qa1.example.test:8443');
});
