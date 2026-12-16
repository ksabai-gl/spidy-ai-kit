import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { newFindings, runChecks } from '../scripts/check-rules.mjs';
import { cleanup, git, makeUiRepo, run, tmp, write } from './fixtures/make-repos.mjs';

/** Write `files` to a temp dir and run the checks (no git needed). */
function scan(kind, files, extra = {}) {
  const root = tmp('kc-rules-');
  write(root, { ...extra, ...files });
  try {
    return runChecks({ root, files: Object.keys(files), kind }).findings;
  } finally {
    cleanup(root);
  }
}
const rules = (findings) => findings.map((f) => f.rule);
const has = (findings, rule, severity) =>
  findings.some((f) => f.rule === rule && (!severity || f.severity === severity));

// ---- C-2.1 sleeps -------------------------------------------------------------------------------
test('C-2.1 sleeps: waitForTimeout, page.pause and setTimeout-as-sleep are blockers; comments and strings are not', () => {
  const bad = scan('generic', {
    'tests/a.spec.ts':
      'await page.waitForTimeout(500);\nawait page.pause();\nawait new Promise((r) => setTimeout(r, 100));\n'
  });
  assert.equal(bad.filter((f) => f.rule === 'C-2.1' && f.severity === 'blocker').length, 3);
  const ok = scan('generic', {
    'tests/a.spec.ts':
      "// await page.waitForTimeout(500);\n/* page.pause() */\nconst note = 'avoid waitForTimeout';\ntest.setTimeout(60_000);\nawait expect(page.locator('h1')).toBeVisible();\n"
  });
  assert.deepEqual(rules(ok), []);
});

// ---- C-1.1 / C-1.2 assertions -----------------------------------------------------------------
test('C-1.1 tautologies are blockers; a real assertion is not', () => {
  const bad = scan('generic', {
    'tests/a.spec.ts':
      'expect(true).toBe(true);\nexpect(ready || true).toBeTruthy();\nexpect(rows.length).toBeGreaterThanOrEqual(0);\n'
  });
  assert.equal(bad.filter((f) => f.rule === 'C-1.1' && f.severity === 'blocker').length, 3);
  assert.equal(
    has(scan('generic', { 'tests/a.spec.ts': 'expect(rows.length).toBeGreaterThan(0);\n' }), 'C-1.1', 'blocker'),
    false
  );
});

test('C-1.2 conditional assert: passes-when-missing is flagged; an else that throws or a bare check is not', () => {
  const bad = scan('generic', {
    'tests/a.spec.ts': 'if (await button.isVisible()) {\n  await expect(button).toBeEnabled();\n}\n'
  });
  assert.ok(has(bad, 'C-1.2', 'blocker'));
  const withElse = scan('generic', {
    'tests/a.spec.ts':
      "if (await button.isVisible()) {\n  await expect(button).toBeEnabled();\n} else {\n  throw new Error('[Account gap] no button');\n}\n"
  });
  assert.equal(has(withElse, 'C-1.2'), false);
  const noAssert = scan('generic', {
    'tests/a.spec.ts': 'if (await dialog.isVisible()) {\n  await dialog.close();\n}\n'
  });
  assert.equal(has(noAssert, 'C-1.2'), false);
});

// ---- C-3.1 / env ---------------------------------------------------------------------------------
test('C-3.1 process.env fallback: blocker in specs, review in the env module; C-3.2 only outside env', () => {
  const spec = scan('ui', {
    'tests/a.spec.ts': "const pw = process.env.QA_PASSWORD || 'hunter2';\nconst u = process.env.QA_USER;\n"
  });
  assert.ok(has(spec, 'C-3.1', 'blocker'));
  assert.ok(has(spec, 'U-4.1', 'blocker'), 'a plain process.env read in a spec');
  assert.equal(spec.filter((f) => f.rule === 'U-4.1').length, 1, 'the fallback line is not reported twice');
  const envModule = scan('ui', {
    'utils/env.ts': "export const x = process.env.QA_FLAG ?? 'false';\nexport const y = process.env.QA_Y;\n"
  });
  assert.ok(has(envModule, 'C-3.1', 'review'));
  assert.equal(has(envModule, 'U-4.1'), false);
  const api = scan('api', { 'tests/a.spec.ts': 'const k = process.env.TOKEN;\n' });
  assert.ok(has(api, 'A-5.3', 'blocker'));
  assert.ok(has(scan('generic', { 'tests/a.spec.ts': 'const k = process.env.TOKEN;\n' }), 'C-3.2', 'review'));
  assert.equal(has(scan('ui', { 'tests/a.spec.ts': 'const ci = process.env.CI;\n' }), 'U-4.1'), false);
});

test('U-10.2 raw k1 write is a blocker', () => {
  assert.ok(
    has(scan('ui', { 'tests/a.spec.ts': "localStorage.setItem('k1', JSON.stringify(s));\n" }), 'U-10.2', 'blocker')
  );
  assert.equal(has(scan('ui', { 'tests/a.spec.ts': "localStorage.setItem('theme', 'dark');\n" }), 'U-10.2'), false);
});

// ---- C-6.3 / C-5.1 ---------------------------------------------------------------------------------
test('C-6.3 .only and C-5.1 skips: UI blocks them, API allows the sanctioned skips', () => {
  assert.ok(
    has(
      scan('generic', { 'tests/a.spec.ts': "test.only('x', async () => {});\ntest.describe.only('y', () => {});\n" }),
      'C-6.3',
      'blocker'
    )
  );
  assert.ok(has(scan('ui', { 'tests/a.spec.ts': "test.skip(!hasRole, 'no role');\n" }), 'C-5.1', 'blocker'));
  assert.ok(has(scan('ui', { 'tests/a.spec.ts': "test.fixme(true, 'later');\n" }), 'C-5.1', 'blocker'));
  const api = scan('api', {
    'tests/a.writes.spec.ts':
      "test.skip(!env.allowWrites, 'writes off');\ntest.fixme(true, pending.description);\ntest.skip(!creds, 'missing credentials');\n"
  });
  assert.equal(has(api, 'C-5.1'), false);
  assert.ok(has(scan('api', { 'tests/a.spec.ts': "test.skip(flaky, 'later');\n" }), 'C-5.1', 'review'));
});

// ---- C-3.5 RegExp ------------------------------------------------------------------------------------
test('C-3.5 RegExp: partial escape is a blocker, unescaped variable is review, escaped or literal is clean', () => {
  assert.ok(has(scan('generic', { 'a.ts': "const e = url.replace(/\\//g, '\\\\/');\n" }), 'C-3.5', 'blocker'));
  assert.ok(has(scan('generic', { 'a.ts': 'const re = new RegExp(userInput, "i");\n' }), 'C-3.5', 'review'));
  const escaped = "const re = new RegExp(`^${v.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&')}$`);\n";
  assert.equal(has(scan('generic', { 'a.ts': escaped }), 'C-3.5'), false);
  assert.equal(has(scan('generic', { 'a.ts': "const re = new RegExp('^abc$', 'i');\n" }), 'C-3.5'), false);
  assert.equal(has(scan('generic', { 'a.ts': 'const re = new RegExp(escapeRegExp(v));\n' }), 'C-3.5'), false);
});

test('C-4.6 page.route without cleanup is review; with unroute it is clean', () => {
  assert.ok(
    has(scan('generic', { 'tests/a.spec.ts': "await page.route('**/api', (r) => r.abort());\n" }), 'C-4.6', 'review')
  );
  assert.equal(
    has(
      scan('generic', {
        'tests/a.spec.ts': "try { await page.route('**/api', h); } finally { await page.unroute('**/api', h); }\n"
      }),
      'C-4.6'
    ),
    false
  );
});

// ---- UI specifics ----------------------------------------------------------------------------------
test('U-8.1 page objects never assert; U-8.2 a silent return on a required control is a blocker', () => {
  const bad = scan('ui', {
    'pages/DashPage.ts':
      "import { expect, type Page } from '@playwright/test';\nexport class D {\n  async go() { await expect(this.x).toBeVisible(); }\n}\n"
  });
  assert.equal(bad.filter((f) => f.rule === 'U-8.1').length, 1, 'one finding per file, with the count');
  assert.match(bad.find((f) => f.rule === 'U-8.1').message, /uses in this file/);
  assert.equal(
    has(
      scan('ui', {
        'pages/Ok.ts': 'export class P {\n  async go() { await this.x.waitFor({ state: "visible" }); }\n}\n'
      }),
      'U-8.1'
    ),
    false
  );
  assert.ok(
    has(
      scan('ui', { 'pages/Dlg.ts': 'if (!(await dialog.isVisible().catch(() => false))) return;\n' }),
      'U-8.2',
      'blocker'
    )
  );
  assert.equal(
    has(scan('ui', { 'tests/a.spec.ts': 'await expect(page.locator("h1")).toBeVisible();\n' }), 'U-8.1'),
    false,
    'specs may expect'
  );
});

test('U-2.x settings specs: console, utils/fixtures import and raw toast CSS', () => {
  const bad = scan('ui', {
    'tests/settings/a.spec.ts':
      "import { test } from '../../utils/fixtures';\nconsole.log('x');\nawait page.locator('.ant-notification').click();\n"
  });
  assert.ok(has(bad, 'U-2.1', 'blocker') && has(bad, 'U-2.2', 'blocker') && has(bad, 'U-2.6', 'blocker'));
  const ok = scan('ui', {
    'tests/settings/a.spec.ts':
      "import { test, expect } from './fixtures';\nimport { step, ok } from './log';\nstep('open');\n"
  });
  assert.equal(
    ok.some((f) => /^U-2/.test(f.rule)),
    false
  );
  assert.equal(
    has(scan('ui', { 'tests/location/a.spec.ts': "console.log('x');\n" }), 'U-2.1'),
    false,
    'location specs may log'
  );
});

test('U-5.6 raw locators in a migrated module (registry present) are blockers; other modules are not', () => {
  const registry = {
    'scripts/locator-modules.mjs': "export const modules = [{ name: 'settings', specDir: 'tests/settings' }];\n"
  };
  const bad = scan(
    'ui',
    { 'tests/settings/a.spec.ts': "await page.getByRole('button').click();\nawait adminPage.locator('x').click();\n" },
    registry
  );
  assert.equal(bad.filter((f) => f.rule === 'U-5.6').length, 2);
  assert.equal(
    has(scan('ui', { 'tests/company/a.spec.ts': "await page.getByRole('button').click();\n" }, registry), 'U-5.6'),
    false
  );
  assert.equal(
    has(scan('ui', { 'tests/settings/a.spec.ts': "await page.getByRole('button').click();\n" }), 'U-5.6'),
    false,
    'no registry, no migrated modules'
  );
  assert.equal(
    has(
      scan('ui', { 'tests/settings/helpers/emailTable.ts': "await page.locator('tr').click();\n" }, registry),
      'U-5.6'
    ),
    false,
    'documented exception'
  );
});

test('U-3.7 unexplained .first() is review; a comment explains it', () => {
  assert.ok(has(scan('ui', { 'tests/settings/a.spec.ts': 'await rows.first().click();\n' }), 'U-3.7', 'review'));
  assert.equal(
    has(
      scan('ui', { 'tests/settings/a.spec.ts': '// any row after the filter\nawait rows.first().click();\n' }),
      'U-3.7'
    ),
    false
  );
});

test('U-7.4 literals that live in utils/test-data are review findings (UI repos only)', () => {
  const seeds = { 'utils/test-data/settings.ts': "export const settingsData = { country: 'Australia' };\n" };
  const bad = scan('ui', { 'tests/location/a.spec.ts': "await page.filterCountry('Australia');\n" }, seeds);
  assert.ok(has(bad, 'U-7.4', 'review'));
  assert.equal(
    has(scan('ui', { 'tests/location/a.spec.ts': 'await page.filterCountry(d.country);\n' }, seeds), 'U-7.4'),
    false
  );
});

// ---- API specifics --------------------------------------------------------------------------------
const goodApiSpec = [
  "import { test, assert } from '../../fixtures';",
  "test.describe('lists', suiteMeta(Modules.location, 'Lists'), () => {",
  "  test('LOC-API-001 Verify list', tcMeta({ id: 'LOC-API-001', endpoint: 'list', smoke: true }), async ({ clientApi }) => {",
  '    const res = await clientApi.list();',
  '    assert.response(res, HttpStatus.OK, LocationSchemas.list);',
  '  });',
  '});',
  ''
].join('\n');

test('API: a compliant spec is clean', () => {
  assert.deepEqual(scan('api', { 'tests/location/a.spec.ts': goodApiSpec }), []);
});

test('API: raw expect, console, literal path, known-defect marker and test.fail are blockers', () => {
  const f = scan('api', {
    'tests/location/a.spec.ts':
      goodApiSpec +
      "expect(res.status).toBe(200);\nconsole.log('x');\nawait clientApi.get('/api/location/list');\n" +
      "// known-defect B4\nconst d = knownDefect('B4');\ntest.fail(true, 'defect');\n"
  });
  for (const r of ['A-2.1', 'A-7.6', 'A-1.7', 'A-3.5']) assert.ok(has(f, r, 'blocker'), `${r} missing: ${rules(f)}`);
});

test('API: a test without assert.*, without tcMeta, and a describe without suiteMeta', () => {
  const f = scan('api', {
    'tests/location/a.spec.ts': [
      "test.describe('x', () => {",
      "  test('LOC-API-002 Verify', async ({ clientApi }) => {",
      '    await clientApi.list();',
      '  });',
      '});',
      ''
    ].join('\n')
  });
  assert.ok(has(f, 'A-2.7', 'blocker') && has(f, 'A-7.2', 'blocker') && has(f, 'A-7.1', 'blocker'));
});

test("API: Playwright's request fixture is a blocker (records headers)", () => {
  const f = scan('api', {
    'tests/location/a.spec.ts':
      goodApiSpec + "test('x', tcMeta({ id: 'X-1' }), async ({ request }) => { assert.ok(await request.get('x')); });\n"
  });
  assert.ok(has(f, 'A-5.3', 'blocker'));
  assert.ok(
    has(scan('api', { 'src/client/x.ts': "import { request } from '@playwright/test';\n" }), 'A-5.3', 'blocker')
  );
});

test('generic kind: core rules only (no API or UI specific findings)', () => {
  const f = scan('generic', {
    'tests/location/a.spec.ts': "expect(res.status).toBe(200);\nconsole.log('x');\nawait page.waitForTimeout(5);\n",
    'pages/P.ts': "import { expect } from '@playwright/test';\n"
  });
  assert.deepEqual([...new Set(rules(f))].sort(), ['C-2.1']);
});

test('C-3.3 committed secrets and evidence are blockers (by path)', () => {
  const f = scan('ui', {
    '.env': 'A=1\n',
    'auth/admin.json': '{}\n',
    'stlc-evidence/x.json': '{}\n',
    '.env.example': 'A=\n'
  });
  assert.equal(f.filter((x) => x.rule === 'C-3.3').length, 3);
});

test('snippets are redacted; findings are capped per file', () => {
  const f = scan('generic', {
    'tests/a.spec.ts': "const password = 'hunter2hunter2'; await page.waitForTimeout(5);\n"
  });
  assert.equal(f[0].snippet.includes('hunter2'), false);
  const many = scan('generic', { 'tests/a.spec.ts': 'await page.waitForTimeout(5);\n'.repeat(60) });
  assert.ok(many.length <= 25);
});

// ---- baseline / new-only ---------------------------------------------------------------------------
test('newFindings keeps only findings that are not in the baseline (line moves tolerated)', () => {
  const a = { rule: 'C-2.1', file: 'a.ts', line: 3, snippet: 'await page.waitForTimeout(5);' };
  const moved = { ...a, line: 40 };
  const fresh = { rule: 'C-2.1', file: 'a.ts', line: 41, snippet: 'await page.waitForTimeout(9);' };
  const key = `${a.rule}|${a.file}|${a.snippet.toLowerCase()}`;
  assert.deepEqual(newFindings([moved, fresh], { keys: [key] }), [fresh]);
  assert.equal(
    newFindings([moved, { ...moved, line: 50 }], { keys: [key] }).length,
    1,
    'a duplicate beyond the baseline count is new'
  );
});

test('CLI: --before records, --after reports only NEW blockers and exits 1; clean after exits 0; usage errors exit 2', () => {
  const repo = makeUiRepo({
    extra: {
      'tests/settings/old.spec.ts':
        "import { test, expect } from './fixtures';\ntest('t', async ({ page }) => {\n  await page.waitForTimeout(100);\n  await expect(page).toHaveURL(/x/);\n});\n"
    }
  });
  const base = path.join(tmp('kc-base-'), 'baseline.json');
  try {
    const rec = run('check-rules.mjs', [
      '--repo',
      repo,
      '--files',
      'tests/settings/old.spec.ts',
      '--before',
      '--baseline',
      base
    ]);
    assert.equal(rec.status, 0, rec.stderr);
    assert.ok(JSON.parse(fs.readFileSync(base, 'utf8')).keys.length >= 1);
    // no change: nothing new
    const same = run('check-rules.mjs', [
      '--repo',
      repo,
      '--files',
      'tests/settings/old.spec.ts',
      '--after',
      '--baseline',
      base,
      '--json'
    ]);
    assert.equal(same.status, 0);
    assert.equal(JSON.parse(same.stdout).totals.blocker, 0);
    // shift lines + add a new banned pattern
    const file = path.join(repo, 'tests/settings/old.spec.ts');
    fs.writeFileSync(file, `// header\n// header\n${fs.readFileSync(file, 'utf8')}\ntest.only('z', async () => {});\n`);
    const after = run('check-rules.mjs', [
      '--repo',
      repo,
      '--files',
      'tests/settings/old.spec.ts',
      '--after',
      '--baseline',
      base,
      '--json'
    ]);
    assert.equal(after.status, 1);
    const j = JSON.parse(after.stdout);
    assert.deepEqual(
      j.findings.filter((f) => f.severity === 'blocker').map((f) => f.rule),
      ['C-6.3']
    );
    assert.match(j.baseline, /1 NEW/);
    // usage
    assert.equal(run('check-rules.mjs', ['--repo', repo, '--before']).status, 2);
    assert.equal(run('check-rules.mjs', ['--repo', repo, '--kind', 'nope']).status, 2);
    assert.equal(run('check-rules.mjs', ['--repo', path.join(repo, 'missing')]).status, 2);
  } finally {
    cleanup(repo, path.dirname(base));
  }
});

test('CLI: --staged checks only staged files; review-only findings exit 0 unless --strict', () => {
  const repo = makeUiRepo();
  try {
    write(repo, {
      'tests/settings/new.spec.ts':
        "import { test, expect } from './fixtures';\ntest('t', async ({ page }) => {\n  await page.waitForTimeout(5);\n  await expect(page).toHaveURL(/x/);\n});\n",
      'tests/settings/other.spec.ts': 'await page.waitForTimeout(5);\n'
    });
    git(repo, 'add', 'tests/settings/new.spec.ts');
    const r = run('check-rules.mjs', ['--repo', repo, '--staged', '--json']);
    assert.equal(r.status, 1);
    const j = JSON.parse(r.stdout);
    assert.deepEqual([...new Set(j.findings.map((f) => f.file))], ['tests/settings/new.spec.ts']);
    write(repo, {
      'tests/settings/review.spec.ts':
        "import { test, expect } from './fixtures';\ntest('t', async ({ page }) => {\n  await rows.first().click();\n  await expect(page).toHaveURL(/x/);\n});\n"
    });
    const rev = run('check-rules.mjs', ['--repo', repo, '--files', 'tests/settings/review.spec.ts', '--json']);
    assert.equal(rev.status, 0);
    assert.ok(JSON.parse(rev.stdout).totals.review >= 1);
    assert.equal(
      run('check-rules.mjs', ['--repo', repo, '--files', 'tests/settings/review.spec.ts', '--strict']).status,
      1
    );
  } finally {
    cleanup(repo);
  }
});
