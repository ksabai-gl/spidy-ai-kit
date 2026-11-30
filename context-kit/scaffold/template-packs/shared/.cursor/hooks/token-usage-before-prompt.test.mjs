import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { classifyPrompt } from './token-usage-before-prompt.mjs';

test('bare /quality-gate does not call the model', () => {
  const result = classifyPrompt('/quality-gate');
  assert.equal(result.continue, false);
  assert.match(result.user_message, /run-quality-gate\.mjs/);
});

test('/quality-gate with only a ticket key does not call the model', () => {
  const result = classifyPrompt('/quality-gate ATS-123');
  assert.equal(result.continue, false);
});

test('/quality-gate yes runs the script and does not call the model', () => {
  const result = classifyPrompt('/quality-gate yes');
  assert.equal(result.continue, false);
  assert.equal(result.action, 'run');
  assert.deepEqual(result.scriptArgs, ['.cursor/scripts/run-quality-gate.mjs']);
});

test('/quality-gate run it runs the script and does not call the model', () => {
  assert.equal(classifyPrompt('/quality-gate run it').action, 'run');
  assert.equal(classifyPrompt('/quality-gate run it').continue, false);
});

test('/quality-gate done does not call the model', () => {
  const result = classifyPrompt('/quality-gate done\n# Quality gate\nexit code 1');
  assert.equal(result.continue, false);
  assert.match(result.user_message, /address/);
});

test('/quality-gate address calls the model', () => {
  assert.equal(classifyPrompt('/quality-gate address').continue, true);
});

test('bare /generate-unit-tests still calls the model so tests can be written', () => {
  assert.equal(classifyPrompt('/generate-unit-tests').continue, true);
});

test('/generate-unit-tests with a ticket still calls the model', () => {
  assert.equal(classifyPrompt('/generate-unit-tests ATS-123').continue, true);
});

test('/generate-unit-tests run does not call the model', () => {
  const result = classifyPrompt('/generate-unit-tests run');
  assert.equal(result.continue, false);
  assert.match(result.user_message, /run-tests\.mjs/);
});

test('/generate-integration-tests run tests does not call the model', () => {
  const result = classifyPrompt('/generate-integration-tests run tests');
  assert.equal(result.continue, false);
  assert.match(result.user_message, /run-tests\.mjs/);
});

test('/generate-e2e-tests execute does not call the model', () => {
  const result = classifyPrompt('/generate-e2e-tests execute');
  assert.equal(result.continue, false);
  assert.match(result.user_message, /run-tests\.mjs/);
});

test('/generate-unit-tests yes still calls the model so tests can be written', () => {
  assert.equal(classifyPrompt('/generate-unit-tests yes').continue, true);
});

test('/generate-unit-tests run yes runs the script and does not call the model', () => {
  const result = classifyPrompt('/generate-unit-tests run yes');
  assert.equal(result.continue, false);
  assert.equal(result.action, 'run');
  assert.deepEqual(result.scriptArgs, ['.cursor/scripts/run-tests.mjs']);
});

test('/generate-unit-tests address calls the model', () => {
  assert.equal(classifyPrompt('/generate-unit-tests address').continue, true);
});

test('/generate-code is not blocked', () => {
  assert.equal(classifyPrompt('/generate-code').continue, true);
});

test('/commit asks which step and does not call the model', () => {
  const result = classifyPrompt('/commit');
  assert.equal(result.continue, false);
  assert.equal(result.action, 'ask');
  assert.match(result.user_message, /\/commit push/);
});

test('/commit yes asks again instead of committing', () => {
  const result = classifyPrompt('/commit yes');
  assert.equal(result.continue, false);
  assert.equal(result.action, 'ask');
});

test('/commit commit previews and does not call the model', () => {
  const result = classifyPrompt('/commit commit');
  assert.equal(result.continue, false);
  assert.equal(result.action, 'run');
  assert.deepEqual(result.scriptArgs, ['.cursor/scripts/run-commit.mjs']);
  assert.match(result.next, /\/commit commit yes/);
});

test('/commit commit yes runs the apply script and does not call the model', () => {
  const result = classifyPrompt('/commit commit yes');
  assert.equal(result.continue, false);
  assert.equal(result.action, 'run');
  assert.deepEqual(result.scriptArgs, ['.cursor/scripts/run-commit.mjs', '--apply']);
});

test('/commit push yes runs the push script', () => {
  assert.deepEqual(classifyPrompt('/commit push yes').scriptArgs, ['.cursor/scripts/run-push.mjs', '--apply']);
});

test('/commit pr previews the pull request script', () => {
  const result = classifyPrompt('/commit pr');
  assert.equal(result.continue, false);
  assert.deepEqual(result.scriptArgs, ['.cursor/scripts/run-create-pr.mjs']);
});

test('/commit all yes runs commit, then push, then the PR', () => {
  const result = classifyPrompt('/commit all yes');
  assert.equal(result.action, 'sequence');
  assert.deepEqual(result.scriptArgsList, [
    ['.cursor/scripts/run-commit.mjs', '--apply'],
    ['.cursor/scripts/run-push.mjs', '--apply'],
    ['.cursor/scripts/run-create-pr.mjs', '--apply'],
  ]);
});

test('/commit address calls the model', () => {
  assert.equal(classifyPrompt('/commit address').continue, true);
});

test('/sync-context address calls the model', () => {
  assert.equal(classifyPrompt('/sync-context address').continue, true);
});

test('/setup-context prints the setup script and does not call the model', () => {
  const result = classifyPrompt('/setup-context');
  assert.equal(result.continue, false);
  assert.match(result.user_message, /run-setup-context\.mjs/);
});

test('/setup-context yes runs the apply script', () => {
  const result = classifyPrompt('/setup-context yes');
  assert.equal(result.continue, false);
  assert.deepEqual(result.scriptArgs, ['.cursor/scripts/run-setup-context.mjs', '--apply']);
});

test('/setup-context with a root path prints --root', () => {
  const result = classifyPrompt('/setup-context C:\\ICIMS');
  assert.equal(result.continue, false);
  assert.match(result.user_message, /--root C:\\ICIMS/);
});

test('/sync-context with a repo path prints --repo', () => {
  const result = classifyPrompt('/sync-context C:\\ICIMS\\person-spa');
  assert.equal(result.continue, false);
  assert.match(result.user_message, /--repo C:\\ICIMS\\person-spa/);
});

test('/sync-context-all prints the all-repos script and does not call the model', () => {
  const result = classifyPrompt('/sync-context-all');
  assert.equal(result.continue, false);
  assert.match(result.user_message, /run-sync-context-all\.mjs/);
});

test('/sync-context-all yes runs the apply script', () => {
  const result = classifyPrompt('/sync-context-all yes');
  assert.equal(result.continue, false);
  assert.deepEqual(result.scriptArgs, ['.cursor/scripts/run-sync-context-all.mjs', '--apply']);
});

test('/help yes runs the help script', () => {
  assert.deepEqual(classifyPrompt('/help yes').scriptArgs, ['.cursor/scripts/run-help.mjs']);
});

test('/code-review runs the common scan and yes writes the PDF', () => {
  const shown = classifyPrompt('/code-review');
  assert.equal(shown.continue, false);
  assert.equal(shown.action, 'run');
  assert.deepEqual(shown.scriptArgs, ['.cursor/scripts/code-review-scan.mjs']);
  const pdf = classifyPrompt('/code-review yes');
  assert.equal(pdf.continue, false);
  assert.deepEqual(pdf.scriptArgs, ['.cursor/scripts/code-review-report.mjs', '--pdf']);
  const address = classifyPrompt('/code-review address');
  assert.equal(address.continue, true);
  assert.equal(address.action, 'address');
});

test('/final-report prints the report command and yes writes the PDF', () => {
  const shown = classifyPrompt('/final-report');
  assert.equal(shown.continue, false);
  assert.equal(shown.action, 'run');
  assert.deepEqual(shown.scriptArgs, ['.cursor/scripts/run-final-report.mjs']);
  const pdf = classifyPrompt('/final-report yes');
  assert.equal(pdf.continue, false);
  assert.deepEqual(pdf.scriptArgs, ['.cursor/scripts/run-final-report.mjs', '--pdf']);
});

test('hook process runs the quality-gate script on yes and skips the model', () => {
  const script = fileURLToPath(new URL('./token-usage-before-prompt.mjs', import.meta.url));
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'token-hook-'));
  const gateDir = path.join(cwd, '.cursor', 'scripts');
  fs.mkdirSync(gateDir, { recursive: true });
  fs.writeFileSync(
    path.join(gateDir, 'run-quality-gate.mjs'),
    'console.log("GATE_OK"); process.exit(0);\n',
  );
  const result = spawnSync(process.execPath, [script], {
    cwd,
    input: JSON.stringify({ prompt: '/quality-gate yes' }),
    encoding: 'utf8',
  });
  const out = JSON.parse(result.stdout);
  assert.equal(out.continue, false);
  assert.match(out.user_message, /GATE_OK/);
  assert.match(out.user_message, /Passed/);
  assert.match(out.user_message, /Next: \/quality-gate address or \/code-review/);
});

test('hook process on a failed script tells the user to say address', () => {
  const script = fileURLToPath(new URL('./token-usage-before-prompt.mjs', import.meta.url));
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'token-hook-'));
  const gateDir = path.join(cwd, '.cursor', 'scripts');
  fs.mkdirSync(gateDir, { recursive: true });
  fs.writeFileSync(
    path.join(gateDir, 'run-quality-gate.mjs'),
    'console.log("GATE_FAIL"); process.exit(1);\n',
  );
  const result = spawnSync(process.execPath, [script], {
    cwd,
    input: JSON.stringify({ prompt: '/quality-gate yes' }),
    encoding: 'utf8',
  });
  const out = JSON.parse(result.stdout);
  assert.equal(out.continue, false);
  assert.match(out.user_message, /GATE_FAIL/);
  assert.match(out.user_message, /Next: \/quality-gate address or \/code-review/);
});
test('hook process blocks a run-only test prompt', () => {
  const script = fileURLToPath(new URL('./token-usage-before-prompt.mjs', import.meta.url));
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'token-hook-'));
  const result = spawnSync(process.execPath, [script], {
    cwd,
    input: JSON.stringify({ prompt: '/generate-integration-tests run tests' }),
    encoding: 'utf8',
  });
  const out = JSON.parse(result.stdout);
  assert.equal(out.continue, false);
  assert.match(out.user_message, /run-tests\.mjs/);
});

test('/check prints the script and yes runs gate, review and report', () => {
  const shown = classifyPrompt('/check');
  assert.equal(shown.continue, false);
  assert.equal(shown.action, 'show');
  assert.deepEqual(classifyPrompt('/check yes').scriptArgs, ['.cursor/scripts/run-check.mjs', '--apply']);
  assert.deepEqual(classifyPrompt('/check continue anyway').scriptArgs, ['.cursor/scripts/run-check.mjs', '--apply', '--waive-gate']);
  assert.equal(classifyPrompt('/check address').continue, true);
});

test('/ship previews the commit and yes runs commit, push and PR', () => {
  const shown = classifyPrompt('/ship');
  assert.equal(shown.continue, false);
  // Bare /ship previews the commit AND the PR description; nothing is applied.
  assert.deepEqual(shown.scriptArgsList, [['.cursor/scripts/run-commit.mjs'], ['.cursor/scripts/run-create-pr.mjs']]);
  assert.match(shown.done, /Preview only/);
  const yes = classifyPrompt('/ship yes');
  assert.equal(yes.action, 'sequence');
  assert.equal(yes.scriptArgsList.length, 3);
  assert.deepEqual(yes.scriptArgsList[2], ['.cursor/scripts/run-create-pr.mjs', '--apply']);
  assert.equal(classifyPrompt('/ship address').continue, true);
});

test('/setup shows a menu and maps words to the setup commands', () => {
  const menu = classifyPrompt('/setup');
  assert.equal(menu.continue, false);
  assert.match(menu.user_message, /\/setup integrations/);
  assert.deepEqual(classifyPrompt('/setup integrations yes').scriptArgs, ['tools/ai-kit/setup-integrations.mjs', '--all', '--interactive', '--verify']);
  assert.deepEqual(classifyPrompt('/setup sync-all yes').scriptArgs, ['.cursor/scripts/run-sync-context-all.mjs', '--apply']);
});

test('/qa affected, cd and report are scripts; other /qa reaches the model', () => {
  assert.deepEqual(classifyPrompt('/qa affected').scriptArgs, ['.cursor/scripts/select-affected-tests.mjs']);
  assert.deepEqual(classifyPrompt('/qa affected full yes').scriptArgs, ['.cursor/scripts/select-affected-tests.mjs', '--full', '--apply']);
  assert.deepEqual(classifyPrompt('/qa affected api').scriptArgs, ['.cursor/scripts/select-affected-tests.mjs', '--area', 'api']);
  assert.deepEqual(classifyPrompt('/qa cd').scriptArgs, ['.cursor/scripts/run-cd-tests.mjs']);
  assert.deepEqual(classifyPrompt('/qa cd stage').scriptArgs, ['.cursor/scripts/run-cd-tests.mjs', '--stage']);
  assert.deepEqual(classifyPrompt('/qa cd https://qa1.example.test yes').scriptArgs, ['.cursor/scripts/run-cd-tests.mjs', '--apply', '--env', 'https://qa1.example.test']);
  assert.deepEqual(classifyPrompt('/qa cd https://qa1.example.test e2e/suite:test yes').scriptArgs, ['.cursor/scripts/run-cd-tests.mjs', '--apply', '--env', 'https://qa1.example.test', '--suite', 'e2e/suite:test']);
  assert.deepEqual(classifyPrompt('/qa report yes').scriptArgs, ['.cursor/scripts/run-qa-report.mjs', '--pdf']);
  assert.equal(classifyPrompt('/qa ATS-1 api').continue, true);
  assert.equal(classifyPrompt('/qa regression').continue, true);
  assert.equal(classifyPrompt('/qa ATS-1 regression').continue, true);
  assert.equal(classifyPrompt('/qa cd address').action, 'address');
});

test('/ticket reaches the model', () => {
  const d = classifyPrompt('/ticket ATS-1');
  assert.equal(d.continue, true);
  assert.equal(d.command, '/ticket');
});

test('Claude / Copilot hook runs a script command and blocks the model', () => {
  const script = fileURLToPath(new URL('./token-usage-host-prompt.mjs', import.meta.url));
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'host-hook-'));
  const dir = path.join(cwd, '.cursor', 'scripts');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'run-check.mjs'), 'console.log("CHECK_OK"); console.log("Next: /ship"); process.exit(0);\n');
  const result = spawnSync(process.execPath, [script], {
    cwd,
    input: JSON.stringify({ prompt: '/check yes', session_id: 's1' }),
    encoding: 'utf8',
  });
  const out = JSON.parse(result.stdout);
  assert.equal(out.decision, 'block');
  assert.match(out.reason, /CHECK_OK/);
});

test('Claude / Copilot hook lets a model command through', () => {
  const script = fileURLToPath(new URL('./token-usage-host-prompt.mjs', import.meta.url));
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'host-hook-'));
  const result = spawnSync(process.execPath, [script], {
    cwd,
    input: JSON.stringify({ prompt: '/ticket ATS-1', session_id: 's1' }),
    encoding: 'utf8',
  });
  const out = JSON.parse(result.stdout || '{}');
  assert.notEqual(out.decision, 'block');
});

test('/kit-help is a script, like /help (Claude Code reserves /help)', () => {
  assert.deepEqual(classifyPrompt('/kit-help').continue, false);
  assert.deepEqual(classifyPrompt('/kit-help advanced yes').scriptArgs, ['.cursor/scripts/run-help.mjs', 'advanced']);
});

test('retry reruns the last script command without the model', () => {
  assert.deepEqual(classifyPrompt('retry', { command: '/check', retry_prompt: '/check yes' }).scriptArgs, ['.cursor/scripts/run-check.mjs', '--apply']);
  assert.deepEqual(classifyPrompt('retry', { command: '/generate-unit-tests', retry_prompt: '/generate-unit-tests run yes' }).scriptArgs, ['.cursor/scripts/run-tests.mjs']);
  // A preview stays a preview: retry after bare /ship must not commit or push.
  const afterPreview = classifyPrompt('retry', { command: '/ship', retry_prompt: '/ship' });
  assert.ok(!(afterPreview.scriptArgsList || []).some((a) => a.includes('--apply')));
  // No saved script prompt (e.g. plain chat came last) → the model handles retry.
  assert.equal(classifyPrompt('retry', { command: '/ship', retry_prompt: null }).continue, true);
  assert.deepEqual(classifyPrompt('/quality-gate retry').scriptArgs, ['.cursor/scripts/run-quality-gate.mjs']);
  assert.equal(classifyPrompt('/generate-unit-tests retry').action, 'run');
  assert.equal(classifyPrompt('retry', { command: '/ticket' }).continue, true);
  assert.equal(classifyPrompt('retry', null).continue, true);
});

test('exact plain phrases act like the bare script command (no model, nothing runs yet)', async () => {
  const { classifyPrompt, plainPhraseCommand } = await import('./token-usage-before-prompt.mjs');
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
  for (const p of ['check the login page', 'fix the check button', 'ship the feature flag for FLAI-1', 'yes', 'work on FLAI-123']) {
    assert.equal(plainPhraseCommand(p), null, p);
    assert.equal(classifyPrompt(p).continue, true, p);
  }
});

test('state is resolved before it is saved, so retry repeats the right thing', async () => {
  const { nextCurrent } = await import('./token-usage-before-prompt.mjs');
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
  const { resolveBlocked, nextCurrent } = await import('./token-usage-before-prompt.mjs');
  const decision = classifyPrompt('/setup integrations yes');
  let ran = false;
  const message = resolveBlocked(decision, () => { ran = true; return { code: 0, out: '' }; });
  assert.equal(ran, false);
  assert.match(message, /setup-integrations\.mjs --all --interactive --verify/);
  assert.match(message, /terminal/);
  assert.equal(nextCurrent(null, decision, '/setup integrations yes').retry_prompt, null);
});

test('/qa triage and /qa impact are scripts; /qa fix goes to the agent', () => {
  assert.deepEqual(classifyPrompt('/qa triage').scriptArgs, ['.cursor/scripts/run-qa-triage.mjs']);
  assert.deepEqual(classifyPrompt('/qa triage reports/run.csv').scriptArgs, ['.cursor/scripts/run-qa-triage.mjs', 'reports/run.csv']);
  assert.deepEqual(classifyPrompt('/qa impact pages/A.ts').scriptArgs, ['.cursor/scripts/run-qa-impact.mjs', 'pages/A.ts']);
  assert.deepEqual(classifyPrompt('triage the failures').scriptArgs, ['.cursor/scripts/run-qa-triage.mjs']);
  assert.equal(classifyPrompt('/qa fix group 1').continue, true);
  assert.equal(classifyPrompt('/qa ATS-1 ui from-recording').continue, true);
});

test('/qa rerun previews then runs; /qa preflight runs at once', () => {
  assert.deepEqual(classifyPrompt('/qa rerun group 2').scriptArgs, ['.cursor/scripts/run-qa-rerun.mjs', '--group', '2']);
  assert.deepEqual(classifyPrompt('/qa rerun group 2 yes').scriptArgs, ['.cursor/scripts/run-qa-rerun.mjs', '--group', '2', '--apply']);
  assert.deepEqual(classifyPrompt('/qa rerun Saves order yes').scriptArgs, ['.cursor/scripts/run-qa-rerun.mjs', '--test', 'Saves order', '--apply']);
  assert.deepEqual(classifyPrompt('/qa rerun group 2 https://qa.example.com yes').scriptArgs, ['.cursor/scripts/run-qa-rerun.mjs', '--group', '2', '--target', 'https://qa.example.com', '--apply']);
  assert.deepEqual(classifyPrompt('/qa rerun group 2 env=sandbox yes').scriptArgs, ['.cursor/scripts/run-qa-rerun.mjs', '--group', '2', '--env', 'sandbox', '--apply']);
  assert.deepEqual(classifyPrompt('/qa preflight').scriptArgs, ['.cursor/scripts/run-qa-preflight.mjs']);
  assert.deepEqual(classifyPrompt('check prerequisites').scriptArgs, ['.cursor/scripts/run-qa-preflight.mjs']);
});

test('sub-agent tokens are counted once and reported separately (Claude Code)', async () => {
  const { extractTokensFromTranscript } = await import('./token-usage-lib.mjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tx-'));
  const main = path.join(dir, 'session1.jsonl');
  const row = (id, i, o, extra = {}) => JSON.stringify({ timestamp: '2026-11-28T10:00:05Z', message: { id, model: 'claude-x', usage: { input_tokens: i, output_tokens: o } }, ...extra });
  fs.writeFileSync(main, [row('m1', 100, 10), row('s1', 50, 5, { isSidechain: true })].join('\n'));
  fs.mkdirSync(path.join(dir, 'session1', 'subagents'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'session1', 'subagents', 'agent-a.jsonl'), [row('s1', 50, 5), row('s2', 200, 20)].join('\n'));
  const t = extractTokensFromTranscript(main, { sinceIso: '2026-11-28T10:00:00Z' });
  assert.equal(t.input_tokens, 350, 'm1 + s1 once + s2');
  assert.equal(t.output_tokens, 35);
  assert.equal(t.subagent_total_tokens, 275);
  assert.equal(t.model, 'claude-x');
  const old = extractTokensFromTranscript(main, { sinceIso: '2026-11-28T11:00:00Z' });
  assert.equal(old, null, 'rows before this turn are ignored');
});

test('/qa history, locators and coverage are read-only scripts', () => {
  assert.deepEqual(classifyPrompt('/qa history').scriptArgs, ['.cursor/scripts/run-qa-history.mjs']);
  assert.deepEqual(classifyPrompt('/qa locators pages').scriptArgs, ['.cursor/scripts/run-qa-locators.mjs', 'pages']);
  assert.deepEqual(classifyPrompt('/qa coverage cases.csv').scriptArgs, ['.cursor/scripts/run-qa-coverage.mjs', 'cases.csv']);
  assert.deepEqual(classifyPrompt('show flaky tests').scriptArgs, ['.cursor/scripts/run-qa-history.mjs']);
  assert.equal(classifyPrompt('test coverage').continue, true, 'ambiguous words still go to the model');
});

test('/ship comments reads PR review comments as a script', () => {
  assert.deepEqual(classifyPrompt('/ship comments').scriptArgs, ['.cursor/scripts/run-pr-comments.mjs']);
  assert.deepEqual(classifyPrompt('/ship comments 42').scriptArgs, ['.cursor/scripts/run-pr-comments.mjs', '--pr', '42']);
  assert.deepEqual(classifyPrompt('show review comments').scriptArgs, ['.cursor/scripts/run-pr-comments.mjs']);
  assert.equal(classifyPrompt('/ticket ATS-1 review').continue, true);
  assert.equal(classifyPrompt('/ship yes').action, 'sequence');
});
