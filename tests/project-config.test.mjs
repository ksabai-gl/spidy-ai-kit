import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { evaluate, loadConfig, stageHintFor } from '../hooks/guardrails.mjs';
import { DEFAULT_PROJECT, isProjectRepo, loadProject } from '../scripts/lib/project.mjs';
import { ruleFilesFor } from '../scripts/lib/repo.mjs';
import { isexample-orgRepo, reviewProject } from '../code-review/scripts/code-review-scan.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aikit-project-'));
const write = (name, data) => {
  const f = path.join(dir, name);
  fs.writeFileSync(f, typeof data === 'string' ? data : JSON.stringify(data));
  return f;
};
const MISSING = path.join(dir, 'missing.json');
const ACME = write('acme.json', {
  name: 'Acme',
  rules: { core: 'acme-core.md', ui: 'acme-ui.md', api: '../../etc/passwd' },
  reviewOverlay: null,
  repoMatch: { prefixes: ['acme-'], names: [], keywords: ['acme'] },
  productionHosts: ['acme.com'],
  nonProductionHosts: ['staging.acme.com']
});
const guardEnv = (project) => ({
  ...process.env,
  AI_KIT_PROJECT_CONFIG: project,
  AI_KIT_GUARDRAILS_CONFIG: MISSING,
  AI_KIT_GUARDRAILS_LOG: path.join(dir, 'audit.jsonl'),
  BASE_URL: '',
  KC_PROD_HOSTS: '',
  KC_NONPROD_HOSTS: ''
});

test('no project file: example-org defaults, same as before', () => {
  const p = loadProject({ AI_KIT_PROJECT_CONFIG: MISSING });
  assert.equal(p.name, 'example-org');
  assert.equal(p.source, 'default');
  assert.deepEqual(p.rules, { ...DEFAULT_PROJECT.rules });
  assert.equal(p.reviewOverlay, 'example-org');
  assert.ok(isProjectRepo('kc-app-testing', {}, '', p));
  assert.ok(isProjectRepo('verify-pro-ivrflow', {}, '', p));
  assert.ok(isProjectRepo('x', { description: 'example-org API tests' }, '', p));
  assert.ok(!isProjectRepo('other-repo', {}, '', p));
});

test('broken project file falls back to the defaults', () => {
  const p = loadProject({ AI_KIT_PROJECT_CONFIG: write('broken.json', '{ not json') });
  assert.equal(p.name, 'example-org');
  assert.equal(loadProject({ AI_KIT_PROJECT_CONFIG: write('array.json', '[1,2]') }).name, 'example-org');
});

test('project file overrides only the keys it sets; rule names stay plain file names', () => {
  const p = loadProject({ AI_KIT_PROJECT_CONFIG: ACME });
  assert.equal(p.name, 'Acme');
  assert.equal(p.rules.core, 'acme-core.md');
  assert.equal(p.rules.ui, 'acme-ui.md');
  assert.equal(p.rules.api, 'api.md', 'a path is refused, the default is kept');
  assert.equal(p.rules.generic, 'generic.md');
  assert.equal(p.reviewOverlay, null);
  assert.equal(p.ticketSystem, 'jira');
  assert.ok(isProjectRepo('acme-web', {}, '', p));
  assert.ok(!isProjectRepo('kc-app-testing', {}, '', p));
});

test('rule files follow the project names', () => {
  const rules = fs.mkdtempSync(path.join(dir, 'rules-'));
  for (const f of ['acme-core.md', 'acme-ui.md']) fs.writeFileSync(path.join(rules, f), '# x\n');
  const p = loadProject({ AI_KIT_PROJECT_CONFIG: ACME });
  assert.deepEqual(
    ruleFilesFor('ui', rules, p).files.map((f) => path.basename(f)),
    ['acme-core.md', 'acme-ui.md']
  );
});

test('guardrails: project hosts are added, example-org production stays blocked', () => {
  const env = guardEnv(ACME);
  const cfg = loadConfig(env);
  for (const h of ['example-org.net', 'example-org.com', 'acme.com']) assert.ok(cfg.productionHosts.includes(h), h);
  for (const h of ['stage.example-org.net', 'staging.acme.com']) assert.ok(cfg.nonProductionHosts.includes(h), h);
  const run = (command) => evaluate({ tool_name: 'Bash', tool_input: { command }, cwd: dir }, env).decision;
  assert.equal(run('curl https://api.example-org.net/v1/users'), 'deny');
  assert.equal(run('curl https://app.acme.com/api'), 'deny');
  assert.equal(run('curl https://staging.acme.com/health'), 'none');
});

test('guardrails: no project file keeps the example-org hosts and stage hint', () => {
  const env = guardEnv(MISSING);
  const cfg = loadConfig(env);
  assert.deepEqual(cfg.productionHosts, ['example-org.net', 'example-org.com']);
  assert.equal(
    stageHintFor(cfg),
    'Use stage (stage.example-org.net / stageapi.example-org.net) or another test environment.'
  );
  const r = evaluate({ tool_name: 'Bash', tool_input: { command: 'curl https://app.example-org.net/x' }, cwd: dir }, env);
  assert.equal(r.decision, 'deny');
});

test('review scan: example-org overlay by default, project file can change or turn it off', () => {
  const d = reviewProject({ AI_KIT_PROJECT_CONFIG: MISSING });
  assert.equal(d.overlay, 'example-org');
  assert.ok(isexample-orgRepo('kc-web', {}, '', d));
  const a = reviewProject({ AI_KIT_PROJECT_CONFIG: ACME });
  assert.equal(a.overlay, null);
  assert.ok(isexample-orgRepo('acme-api', {}, '', a));
  assert.ok(!isexample-orgRepo('kc-web', {}, '', a));
});


