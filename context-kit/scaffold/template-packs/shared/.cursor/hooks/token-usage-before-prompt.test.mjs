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
  assert.deepEqual(result.scriptArgs, ['.cursor/scripts/run-quality-gate.mjs', '--base', 'master']);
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
