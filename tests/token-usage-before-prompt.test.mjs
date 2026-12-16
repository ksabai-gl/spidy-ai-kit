import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { classifyPrompt } from '../hooks/token-usage-before-prompt.mjs';

test('/generate-ui-tests still calls the model so tests can be written', () => {
  assert.equal(classifyPrompt('/generate-ui-tests').continue, true);
  assert.equal(classifyPrompt('/generate-ui-tests yes').continue, true);
  assert.equal(classifyPrompt('/generate-ui-tests address').continue, true);
});

test('/generate-ui-tests run prints the runner; run yes runs it with no model', () => {
  const shown = classifyPrompt('/generate-ui-tests execute');
  assert.equal(shown.continue, false);
  assert.match(shown.user_message, /run-tests.mjs/);
  const result = classifyPrompt('/generate-ui-tests run yes');
  assert.equal(result.continue, false);
  assert.equal(result.action, 'run');
  assert.deepEqual(result.scriptArgs, ['scripts/run-tests.mjs']);
});

test('removed commands are not routed by the hook', () => {
  for (const cmd of [
    '/quality-gate',
    '/quality-gate yes',
    '/commit',
    '/commit push yes',
    '/generate-e2e-tests run yes',
    '/sync-context yes'
  ]) {
    const result = classifyPrompt(cmd);
    assert.equal(result.continue, true, cmd);
    assert.notEqual(result.action, 'run', cmd);
  }
});
/** A throw-away kit folder: the real hooks next to fake scripts, so a hook process runs the fake gate. */
function tempKit(scripts) {
  const kit = fs.mkdtempSync(path.join(os.tmpdir(), 'token-kit-'));
  const hooksSrc = fileURLToPath(new URL('../hooks/', import.meta.url));
  fs.mkdirSync(path.join(kit, 'hooks'), { recursive: true });
  for (const f of fs.readdirSync(hooksSrc)) fs.copyFileSync(path.join(hooksSrc, f), path.join(kit, 'hooks', f));
  fs.mkdirSync(path.join(kit, 'scripts'), { recursive: true });
  for (const [name, body] of Object.entries(scripts)) fs.writeFileSync(path.join(kit, 'scripts', name), body);
  return kit;
}

test('/help yes runs the help script', () => {
  assert.deepEqual(classifyPrompt('/help yes').scriptArgs, ['scripts/run-help.mjs']);
});

test('hook process runs the check script on yes and skips the model', () => {
  const kit = tempKit({ 'run-check.mjs': 'console.log("CHECK_OK"); process.exit(0);' });
  const script = path.join(kit, 'hooks', 'token-usage-before-prompt.mjs');
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'token-hook-'));
  const result = spawnSync(process.execPath, [script], {
    cwd,
    input: JSON.stringify({ prompt: '/check yes' }),
    encoding: 'utf8'
  });
  const out = JSON.parse(result.stdout);
  assert.equal(out.continue, false);
  assert.match(out.user_message, /CHECK_OK/);
  assert.match(out.user_message, /Passed/);
});

test('hook process on a failed script tells the user to say address', () => {
  const kit = tempKit({ 'run-check.mjs': 'console.log("CHECK_FAIL"); process.exit(1);' });
  const script = path.join(kit, 'hooks', 'token-usage-before-prompt.mjs');
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'token-hook-'));
  const result = spawnSync(process.execPath, [script], {
    cwd,
    input: JSON.stringify({ prompt: '/check yes' }),
    encoding: 'utf8'
  });
  const out = JSON.parse(result.stdout);
  assert.equal(out.continue, false);
  assert.match(out.user_message, /CHECK_FAIL/);
  assert.match(out.user_message, /\/check address/);
});
test('hook process blocks a run-only test prompt', () => {
  const script = fileURLToPath(new URL('../hooks/token-usage-before-prompt.mjs', import.meta.url));
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'token-hook-'));
  const result = spawnSync(process.execPath, [script], {
    cwd,
    input: JSON.stringify({ prompt: '/generate-ui-tests run tests' }),
    encoding: 'utf8'
  });
  const out = JSON.parse(result.stdout);
  assert.equal(out.continue, false);
  assert.match(out.user_message, /run-tests\.mjs/);
});

test('/check prints the script and yes runs gate, review scan and impact', () => {
  const shown = classifyPrompt('/check');
  assert.equal(shown.continue, false);
  assert.equal(shown.action, 'show');
  assert.deepEqual(classifyPrompt('/check yes').scriptArgs, ['scripts/run-check.mjs', '--apply']);
  assert.deepEqual(classifyPrompt('/check continue anyway').scriptArgs, [
    'scripts/run-check.mjs',
    '--apply',
    '--waive-gate'
  ]);
  assert.equal(classifyPrompt('/check address').continue, true);
});

test('/ship previews the commit and yes runs commit, push and PR', () => {
  const shown = classifyPrompt('/ship');
  assert.equal(shown.continue, false);
  // Bare /ship previews the commit AND the PR description; nothing is applied.
  assert.deepEqual(shown.scriptArgsList, [['scripts/run-commit.mjs'], ['scripts/run-create-pr.mjs']]);
  assert.match(shown.done, /Preview only/);
  const yes = classifyPrompt('/ship yes');
  assert.equal(yes.action, 'sequence');
  assert.equal(yes.scriptArgsList.length, 3);
  assert.deepEqual(yes.scriptArgsList[2], ['scripts/run-create-pr.mjs', '--apply']);
  assert.equal(classifyPrompt('/ship address').continue, true);
});

test('/setup shows a menu and maps words to the setup commands', () => {
  const menu = classifyPrompt('/setup');
  assert.equal(menu.continue, false);
  assert.match(menu.user_message, /\/setup integrations/);
  assert.deepEqual(classifyPrompt('/setup integrations yes').scriptArgs, [
    'scripts/setup-integrations.mjs',
    '--all',
    '--interactive',
    '--verify'
  ]);
  assert.deepEqual(classifyPrompt('/setup sync yes').continue, false);
});

test('/qa affected, cd and report are scripts; other /qa reaches the model', () => {
  assert.deepEqual(classifyPrompt('/qa affected').scriptArgs, ['scripts/select-affected-tests.mjs']);
  assert.deepEqual(classifyPrompt('/qa affected full yes').scriptArgs, [
    'scripts/select-affected-tests.mjs',
    '--full',
    '--apply'
  ]);
  assert.deepEqual(classifyPrompt('/qa affected api').scriptArgs, [
    'scripts/select-affected-tests.mjs',
    '--area',
    'api'
  ]);
  assert.deepEqual(classifyPrompt('/qa cd').scriptArgs, ['scripts/run-cd-tests.mjs']);
  assert.deepEqual(classifyPrompt('/qa cd stage').scriptArgs, ['scripts/run-cd-tests.mjs', '--stage']);
  assert.deepEqual(classifyPrompt('/qa cd https://qa1.example.test yes').scriptArgs, [
    'scripts/run-cd-tests.mjs',
    '--apply',
    '--env',
    'https://qa1.example.test'
  ]);
  assert.deepEqual(classifyPrompt('/qa cd https://qa1.example.test e2e/suite:test yes').scriptArgs, [
    'scripts/run-cd-tests.mjs',
    '--apply',
    '--env',
    'https://qa1.example.test',
    '--suite',
    'e2e/suite:test'
  ]);
  assert.deepEqual(classifyPrompt('/qa report yes').scriptArgs, ['scripts/run-qa-report.mjs', '--pdf']);
  assert.equal(classifyPrompt('/qa ATS-1 api').continue, true);
  assert.equal(classifyPrompt('/qa regression').continue, true);
  assert.equal(classifyPrompt('/qa ATS-1 regression').continue, true);
  assert.equal(classifyPrompt('/qa cd address').action, 'address');
});

test('Claude / Copilot hook runs a script command and blocks the model', () => {
  const kit = tempKit({ 'run-check.mjs': 'console.log("CHECK_OK"); console.log("Next: /ship"); process.exit(0);' });
  const script = path.join(kit, 'hooks', 'token-usage-host-prompt.mjs');
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'host-hook-'));
  const result = spawnSync(process.execPath, [script], {
    cwd,
    input: JSON.stringify({ prompt: '/check yes', session_id: 's1' }),
    encoding: 'utf8'
  });
  const out = JSON.parse(result.stdout);
  assert.equal(out.decision, 'block');
  assert.match(out.reason, /CHECK_OK/);
});

test('Claude / Copilot hook lets a model command through', () => {
  const script = fileURLToPath(new URL('../hooks/token-usage-host-prompt.mjs', import.meta.url));
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'host-hook-'));
  const result = spawnSync(process.execPath, [script], {
    cwd,
    input: JSON.stringify({ prompt: '/qa KEY-1 api', session_id: 's1' }),
    encoding: 'utf8'
  });
  const out = JSON.parse(result.stdout || '{}');
  assert.notEqual(out.decision, 'block');
});

test('/kit-help is a script, like /help (Claude Code reserves /help)', () => {
  assert.deepEqual(classifyPrompt('/kit-help').continue, false);
  assert.deepEqual(classifyPrompt('/kit-help advanced yes').scriptArgs, ['scripts/run-help.mjs', 'advanced']);
});

test('retry reruns the last script command without the model', () => {
  assert.deepEqual(classifyPrompt('retry', { command: '/check', retry_prompt: '/check yes' }).scriptArgs, [
    'scripts/run-check.mjs',
    '--apply'
  ]);
  assert.deepEqual(
    classifyPrompt('retry', { command: '/generate-ui-tests', retry_prompt: '/generate-ui-tests run yes' }).scriptArgs,
    ['scripts/run-tests.mjs']
  );
  // A preview stays a preview: retry after bare /ship must not commit or push.
  const afterPreview = classifyPrompt('retry', { command: '/ship', retry_prompt: '/ship' });
  assert.ok(!(afterPreview.scriptArgsList || []).some((a) => a.includes('--apply')));
  // No saved script prompt (e.g. plain chat came last) → the model handles retry.
  assert.equal(classifyPrompt('retry', { command: '/ship', retry_prompt: null }).continue, true);
  assert.equal(classifyPrompt('/generate-ui-tests retry').action, 'run');
  assert.equal(classifyPrompt('retry', { command: '/qa' }).continue, true);
  assert.equal(classifyPrompt('retry', null).continue, true);
});

test('exact plain phrases act like the bare script command (no model, nothing runs yet)', async () => {
  const { classifyPrompt, plainPhraseCommand } = await import('../hooks/token-usage-before-prompt.mjs');
  assert.equal(plainPhraseCommand('Check my changes.'), '/check');
  assert.equal(plainPhraseCommand('please ship it'), '/ship');
  assert.equal(plainPhraseCommand('Raise the PR'), '/ship');
  assert.equal(plainPhraseCommand('run affected tests'), '/qa affected');
  for (const p of ['check my changes', 'ship it', 'run affected tests', 'qa report']) {
    const d = classifyPrompt(p);
    assert.equal(d.continue, false, p);
    assert.equal(d.plainPhrase, true, p);
    assert.ok(!(d.scriptArgs || []).includes('--apply'), `${p} must only preview`);
    assert.ok(!(d.scriptArgsList || []).some((args) => args.includes('--apply')), `${p} must not apply anything`);
  }
  for (const p of [
    'check the login page',
    'fix the check button',
    'ship the feature flag for FLAI-1',
    'yes',
    'work on FLAI-123'
  ]) {
    assert.equal(plainPhraseCommand(p), null, p);
    assert.equal(classifyPrompt(p).continue, true, p);
  }
});

test('state is resolved before it is saved, so retry repeats the right thing', async () => {
  const { nextCurrent } = await import('../hooks/token-usage-before-prompt.mjs');
  let state = { command: '/ship', retry_prompt: '/ship yes' };
  // Plain phrase after /ship → saved as /check (preview), not /ship.
  state = nextCurrent(state, classifyPrompt('check my changes', state), 'check my changes');
  assert.equal(state.command, '/check');
  assert.equal(state.retry_prompt, '/check');
  assert.ok(!(classifyPrompt('retry', state).scriptArgsList || []).some((a) => a.includes('--apply')));
  // Plain chat keeps the command for token attribution but clears retry.
  state = nextCurrent(state, classifyPrompt('what does the save handler do', state), 'what does the save handler do');
  assert.equal(state.command, '/check');
  assert.equal(state.retry_prompt, null);
  assert.equal(classifyPrompt('retry', state).continue, true);
  // retry itself does not change the state.
  const s2 = { command: '/check', retry_prompt: '/check yes' };
  assert.equal(nextCurrent(s2, classifyPrompt('retry', s2), 'retry'), null);
});

test('interactive setup is printed for the terminal, never run in the hook', async () => {
  const { resolveBlocked, nextCurrent } = await import('../hooks/token-usage-before-prompt.mjs');
  const decision = classifyPrompt('/setup integrations yes');
  let ran = false;
  const message = resolveBlocked(decision, () => {
    ran = true;
    return { code: 0, out: '' };
  });
  assert.equal(ran, false);
  assert.match(message, /setup-integrations\.mjs --all --interactive --verify/);
  assert.match(message, /terminal/);
  assert.equal(nextCurrent(null, decision, '/setup integrations yes').retry_prompt, null);
});

test('/qa triage and /qa impact are scripts; /qa fix goes to the agent', () => {
  assert.deepEqual(classifyPrompt('/qa triage').scriptArgs, ['scripts/run-qa-triage.mjs']);
  assert.deepEqual(classifyPrompt('/qa triage reports/run.csv').scriptArgs, [
    'scripts/run-qa-triage.mjs',
    'reports/run.csv'
  ]);
  assert.deepEqual(classifyPrompt('/qa impact pages/A.ts').scriptArgs, ['scripts/run-qa-impact.mjs', 'pages/A.ts']);
  assert.deepEqual(classifyPrompt('triage the failures').scriptArgs, ['scripts/run-qa-triage.mjs']);
  assert.equal(classifyPrompt('/qa fix group 1').continue, true);
  assert.equal(classifyPrompt('/qa ATS-1 ui from-recording').continue, true);
});

test('/qa rerun previews then runs; /qa preflight runs at once', () => {
  assert.deepEqual(classifyPrompt('/qa rerun group 2').scriptArgs, ['scripts/run-qa-rerun.mjs', '--group', '2']);
  assert.deepEqual(classifyPrompt('/qa rerun group 2 yes').scriptArgs, [
    'scripts/run-qa-rerun.mjs',
    '--group',
    '2',
    '--apply'
  ]);
  assert.deepEqual(classifyPrompt('/qa rerun Saves order yes').scriptArgs, [
    'scripts/run-qa-rerun.mjs',
    '--test',
    'Saves order',
    '--apply'
  ]);
  assert.deepEqual(classifyPrompt('/qa rerun group 2 https://qa.example.com yes').scriptArgs, [
    'scripts/run-qa-rerun.mjs',
    '--group',
    '2',
    '--target',
    'https://qa.example.com',
    '--apply'
  ]);
  assert.deepEqual(classifyPrompt('/qa rerun group 2 env=sandbox yes').scriptArgs, [
    'scripts/run-qa-rerun.mjs',
    '--group',
    '2',
    '--env',
    'sandbox',
    '--apply'
  ]);
  assert.deepEqual(classifyPrompt('/qa preflight').scriptArgs, ['scripts/run-qa-preflight.mjs']);
  assert.deepEqual(classifyPrompt('check prerequisites').scriptArgs, ['scripts/run-qa-preflight.mjs']);
});

test('sub-agent tokens are counted once and reported separately (Claude Code)', async () => {
  const { extractTokensFromTranscript } = await import('../hooks/token-usage-lib.mjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tx-'));
  const main = path.join(dir, 'session1.jsonl');
  const row = (id, i, o, extra = {}) =>
    JSON.stringify({
      timestamp: '2026-11-28T10:00:05Z',
      message: { id, model: 'claude-x', usage: { input_tokens: i, output_tokens: o } },
      ...extra
    });
  fs.writeFileSync(main, [row('m1', 100, 10), row('s1', 50, 5, { isSidechain: true })].join('\n'));
  fs.mkdirSync(path.join(dir, 'session1', 'subagents'), { recursive: true });
  fs.writeFileSync(
    path.join(dir, 'session1', 'subagents', 'agent-a.jsonl'),
    [row('s1', 50, 5), row('s2', 200, 20)].join('\n')
  );
  const t = extractTokensFromTranscript(main, { sinceIso: '2026-11-28T10:00:00Z' });
  assert.equal(t.input_tokens, 350, 'm1 + s1 once + s2');
  assert.equal(t.output_tokens, 35);
  assert.equal(t.subagent_total_tokens, 275);
  assert.equal(t.model, 'claude-x');
  const old = extractTokensFromTranscript(main, { sinceIso: '2026-11-28T11:00:00Z' });
  assert.equal(old, null, 'rows before this turn are ignored');
});

test('/qa history, locators and coverage are read-only scripts', () => {
  assert.deepEqual(classifyPrompt('/qa history').scriptArgs, ['scripts/run-qa-history.mjs']);
  assert.deepEqual(classifyPrompt('/qa locators pages').scriptArgs, ['scripts/run-qa-locators.mjs', 'pages']);
  assert.deepEqual(classifyPrompt('/qa coverage cases.csv').scriptArgs, ['scripts/run-qa-coverage.mjs', 'cases.csv']);
  assert.deepEqual(classifyPrompt('show flaky tests').scriptArgs, ['scripts/run-qa-history.mjs']);
  assert.equal(classifyPrompt('test coverage').continue, true, 'ambiguous words still go to the model');
});

test('/ship comments reads PR review comments as a script', () => {
  assert.deepEqual(classifyPrompt('/ship comments').scriptArgs, ['scripts/run-pr-comments.mjs']);
  assert.deepEqual(classifyPrompt('/ship comments 42').scriptArgs, ['scripts/run-pr-comments.mjs', '--pr', '42']);
  assert.deepEqual(classifyPrompt('show review comments').scriptArgs, ['scripts/run-pr-comments.mjs']);
  assert.equal(classifyPrompt('/qa KEY-1 fix').continue, true);
  assert.equal(classifyPrompt('/ship yes').action, 'sequence');
});
