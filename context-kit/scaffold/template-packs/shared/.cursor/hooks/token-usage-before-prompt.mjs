#!/usr/bin/env node
/**
 * beforeSubmitPrompt —
 * 1) Stamp slash command for token-usage log
 * 2) Block bare terminal-only commands so Cursor does NOT call the model
 *    (avoids 100k–300k history tax). User runs the script in the IDE terminal.
 *
 * Bare command prints the terminal line (copy-paste). `yes` runs that script
 * here and does not call the model. The model starts only for `address`
 * after a failure, and only when the user asks.
 *
 * Test commands stay on the model for writing. `/generate-unit-tests yes`
 * still writes tests. `/generate-unit-tests run` prints the runner.
 * `/generate-unit-tests run yes` runs it.
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  detectSlashCommand,
  readStdinJson,
  writeCurrent,
  writeStdoutJson,
} from './token-usage-lib.mjs';

/** Writing tests needs the model. Running them does not. */
const TEST_RUN = new Set([
  '/generate-unit-tests',
  '/generate-integration-tests',
  '/generate-e2e-tests',
]);

const QUALITY_GATE_ARGS = ['.cursor/scripts/run-quality-gate.mjs', '--base', 'master'];
const TEST_RUN_ARGS = ['.cursor/scripts/run-tests.mjs'];
const RUN_CONFIRM = /^(yes|y|run it|yes run|go ahead and run)$/i;
const COMMIT_CHOICES = {
  commit: {
    show: ['.cursor/scripts/run-commit.mjs'],
    run: ['.cursor/scripts/run-commit.mjs', '--apply'],
  },
  push: {
    show: ['.cursor/scripts/run-push.mjs'],
    run: ['.cursor/scripts/run-push.mjs', '--apply'],
  },
  pr: {
    show: ['.cursor/scripts/run-create-pr.mjs'],
    run: ['.cursor/scripts/run-create-pr.mjs', '--apply'],
  },
};
const COMMIT_MENU = [
  'No model turn.',
  '',
  'What should /commit do?',
  '  commit  — commit only',
  '  push    — push only if a commit is already there',
  '  pr      — open the PR only if the branch is already on the remote',
  '  all     — commit, then push, then open the PR. Stop if one fails.',
  '',
  'Reply `/commit commit`, `/commit push`, `/commit pr`, or `/commit all`.',
  'That reply previews. Add `yes` to apply: `/commit commit yes`.',
].join('\n');

/** Preview on the bare command. `yes` runs the apply args. Help and reports have no apply flag. */
const SCRIPT_COMMANDS = {
  '/quality-gate': { show: QUALITY_GATE_ARGS, run: QUALITY_GATE_ARGS },
  '/commit': {
    show: ['.cursor/scripts/run-commit.mjs'],
    run: ['.cursor/scripts/run-commit.mjs', '--apply'],
  },
  '/sync-context': {
    show: ['.cursor/scripts/run-sync-context.mjs'],
    run: ['.cursor/scripts/run-sync-context.mjs', '--apply'],
  },
  '/setup-context': {
    show: ['.cursor/scripts/run-setup-context.mjs'],
    run: ['.cursor/scripts/run-setup-context.mjs', '--apply'],
  },
  '/setup-integrations': {
    show: ['tools/ai-kit/setup-integrations.mjs', '--help'],
    run: ['tools/ai-kit/setup-integrations.mjs', '--all', '--interactive', '--verify'],
  },
  '/sync-context-all': {
    show: ['.cursor/scripts/run-sync-context-all.mjs'],
    run: ['.cursor/scripts/run-sync-context-all.mjs', '--apply'],
  },
  '/help': {
    show: ['.cursor/scripts/run-help.mjs'],
    run: ['.cursor/scripts/run-help.mjs'],
  },
  '/final-report': {
    show: ['.cursor/scripts/run-final-report.mjs'],
    run: ['.cursor/scripts/run-final-report.mjs', '--pdf'],
  },
  '/code-review': {
    show: ['.cursor/scripts/code-review-scan.mjs'],
    run: ['.cursor/scripts/code-review-report.mjs', '--pdf'],
  },
};

function remainder(prompt, command) {
  return String(prompt || '')
    .trim()
    .replace(new RegExp(`^/?${command.slice(1)}\\b`, 'i'), '')
    .trim();
}

function helpTopic(rest) {
  if (!rest || RUN_CONFIRM.test(rest) || /^address\b/i.test(rest) || /^done\b/i.test(rest)) return [];
  const topic = rest.split(/\s+/)[0];
  if (!/^[a-z0-9-]+$/i.test(topic)) return [];
  return [topic];
}

function leftoverPath(rest) {
  const text = String(rest || '')
    .trim()
    .replace(/\s+(yes|y|run it|yes run|go ahead and run|address|done)$/i, '')
    .trim();
  if (!text || RUN_CONFIRM.test(text) || /^(address|done)$/i.test(text)) return null;
  return text.split(/\s+/)[0];
}

function scriptArgsFor(command, mode, prompt) {
  if (TEST_RUN.has(command)) return TEST_RUN_ARGS;
  const spec = SCRIPT_COMMANDS[command];
  if (!spec) return null;
  const args = [...(mode === 'run' ? spec.run : spec.show)];
  const rest = remainder(prompt, command);
  if (command === '/help') args.push(...helpTopic(rest));
  const extra = leftoverPath(rest);
  if (command === '/setup-context' && extra) args.push('--root', extra);
  if (command === '/sync-context' && extra) args.push('--repo', extra);
  if (command === '/sync-context-all' && extra) args.push('--root', extra);
  return args;
}

function scriptCommandAction(prompt, command) {
  if (!command || !SCRIPT_COMMANDS[command]) return null;
  const rest = remainder(prompt, command);
  if (/^address\b/i.test(rest)) return 'address';
  if (RUN_CONFIRM.test(rest) || /(?:^|\s)(yes|y|run it|yes run|go ahead and run)$/i.test(rest.trim())) {
    return 'run';
  }
  if (/^done\b/i.test(rest)) return 'paste';
  return 'show';
}

function commitRequest(rest) {
  const parts = String(rest || '').trim().split(/\s+/).filter(Boolean);
  const head = (parts[0] || '').toLowerCase();
  if (!Object.prototype.hasOwnProperty.call(COMMIT_CHOICES, head) && head !== 'all') return null;
  const apply = parts.some((part) => RUN_CONFIRM.test(part));
  return { choice: head, apply };
}

function testRunAction(prompt, command) {
  if (!command || !TEST_RUN.has(command)) return null;
  const rest = remainder(prompt, command);
  if (/^address\b/i.test(rest)) return 'address';
  if (/^(run it|run yes|yes run|execute yes|execute it)$/i.test(rest)) return 'run';
  if (/^(run|execute)(\s+tests)?$/i.test(rest)) return 'show';
  return 'allow';
}

/**
 * Wrap a single command in a real fenced code block (```) so the chat UI renders
 * a monospace block with a Copy button. Plain indented text has no Copy button and
 * invites manual retyping — which is exactly how a stray leading character (e.g. a
 * copied ">" prompt glyph) ends up pasted into the user's shell and breaks the paste
 * (PowerShell: "The term '>' is not recognized..."). Copying the fenced block's exact
 * bytes avoids that class of error entirely.
 */
function fence(line) {
  return ['```', line, '```'];
}

function showMessage(command, prompt) {
  const showLine = `node ${scriptArgsFor(command, 'show', prompt).join(' ')}`;
  const runLine = `node ${scriptArgsFor(command, 'run', prompt).join(' ')}`;
  if (TEST_RUN.has(command)) {
    return [
      'No model turn.',
      '',
      'Copy and run this in the IDE terminal (repo root):',
      '',
      ...fence(showLine),
      '',
      `Or reply \`${command} run yes\` and this hook runs that same script.`,
      `Writing tests is unchanged — \`${command}\` with no \`run\` still starts the Agent.`,
      `If the run fails, reply \`${command} address\` to have the agent look. It will preview fixes and wait before editing.`,
    ].join('\n');
  }
  const lines = [
    'No model turn.',
    '',
    'Copy and run this in the IDE terminal (repo root):',
    '',
    ...fence(showLine),
  ];
  if (runLine === showLine) {
    lines.push('', `Or reply \`${command} yes\` and this hook runs that same script.`);
  } else {
    lines.push('', `Or reply \`${command} yes\` and this hook runs:`, '', ...fence(runLine));
  }
  lines.push(
    '',
    `If it fails, reply \`${command} address\` to have the agent look. It will preview fixes and wait before editing.`,
  );
  return lines.join('\n');
}

function pasteMessage(command) {
  return [
    'No model turn.',
    '',
    'Pasted output stays in the terminal record.',
    `If the script failed, reply \`${command} address\` to have the agent look. It will preview fixes and wait before editing.`,
  ].join('\n');
}

/** Pure decision used by the hook and by tests. Does not read stdin or run scripts. */
export function classifyPrompt(prompt) {
  const command = detectSlashCommand(prompt);
  if (command === '/commit') {
    const rest = remainder(prompt, command);
    if (/^address\b/i.test(rest)) return { continue: true, command, action: 'address' };
    const request = commitRequest(rest);
    if (!request) return { continue: false, command, action: 'ask', user_message: COMMIT_MENU };
    if (request.choice === 'all' && request.apply) {
      return {
        continue: false,
        command,
        action: 'sequence',
        scriptArgsList: ['commit', 'push', 'pr'].map((step) => [...COMMIT_CHOICES[step].run]),
      };
    }
    const step = request.choice === 'all' ? 'commit' : request.choice;
    const mode = request.apply ? 'run' : 'show';
    return {
      continue: false,
      command,
      action: 'run',
      scriptArgs: [...COMMIT_CHOICES[step][mode]],
      next: request.apply ? null : `Preview only. Reply \`/commit ${request.choice} yes\` to apply.`,
    };
  }
  const action = scriptCommandAction(prompt, command) || testRunAction(prompt, command) || 'allow';
  if (action === 'allow' || action === 'address') {
    return { continue: true, command, action };
  }
  if (action === 'run' || action === 'preview' || ((command === '/final-report' || command === '/code-review') && action === 'show')) {
    return {
      continue: false,
      command,
      action: 'run',
      scriptArgs: scriptArgsFor(command, action === 'run' ? 'run' : 'show', prompt),
      user_message: showMessage(command, prompt),
    };
  }
  if (action === 'paste') {
    return { continue: false, command, action: 'paste', user_message: pasteMessage(command) };
  }
  return { continue: false, command, action: 'show', user_message: showMessage(command, prompt) };
}

function clip(text, max = 6000) {
  const value = String(text || '').trim();
  if (!value) return '(no output)';
  if (value.length <= max) return value;
  return `${value.slice(0, max)}\n… (truncated ${value.length - max} chars)`;
}

export function formatScriptResult(command, scriptArgs, result, nextOverride) {
  const line = `node ${scriptArgs.join(' ')}`;
  const passed = result.code === 0;
  const scriptHasNext = (command === '/quality-gate' && /Next: \/(?:code-review|quality-gate address)/.test(result.out))
    || (command === '/final-report' && /Next: \/commit/.test(result.out))
    || (command === '/code-review' && /Next: \/final-report/.test(result.out));
  const next = scriptHasNext
    ? ''
    : (command === '/quality-gate'
      ? 'Next: /quality-gate address or /code-review'
      : (!passed
        ? `Failed. Reply \`${command} address\` if you want the agent to look. It will preview fixes and wait before editing.`
        : (nextOverride || 'Passed. No model turn.')));
  const parts = [`${passed ? 'Passed' : 'Failed'} — \`${line}\``, '', clip(result.out)];
  if (next) parts.push('', next);
  return parts.join('\n');
}

function runScript(scriptArgs) {
  const result = spawnSync(process.execPath, scriptArgs, {
    cwd: process.cwd(),
    encoding: 'utf8',
    timeout: 600_000,
    maxBuffer: 8 * 1024 * 1024,
  });
  return {
    code: result.status === null ? 1 : result.status,
    out: `${result.stdout || ''}${result.stderr || ''}${result.error ? `\n${result.error.message}` : ''}`,
  };
}

function runningAsScript() {
  const entry = process.argv[1];
  if (!entry) return false;
  return path.resolve(fileURLToPath(import.meta.url)) === path.resolve(entry);
}

function main() {
  try {
    const payload = readStdinJson();
    const prompt = payload.prompt || '';
    const decision = classifyPrompt(prompt);

    if (decision.command) {
      writeCurrent({
        command: decision.command,
        stamped_at: new Date().toISOString(),
        conversation_id: payload.conversation_id || payload.session_id || null,
        generation_id: payload.generation_id || null,
        prompt_preview: String(prompt).slice(0, 120),
        host: 'cursor',
      });
    }

    if (!decision.continue) {
      let user_message = decision.user_message;
      if (decision.action === 'sequence') {
        const chunks = [];
        let failed = false;
        for (const args of decision.scriptArgsList) {
          const result = runScript(args);
          chunks.push(formatScriptResult(decision.command, args, result));
          if (result.code !== 0) {
            failed = true;
            break;
          }
        }
        if (!failed) chunks.push('Commit, push, and PR finished.');
        user_message = chunks.join('\n\n');
      } else if (decision.action === 'run') {
        const result = runScript(decision.scriptArgs);
        user_message = formatScriptResult(decision.command, decision.scriptArgs, result, decision.next);
      }
      writeStdoutJson({
        continue: false,
        user_message,
      });
      process.exit(0);
    }
  } catch {
    // fail open
  }

  writeStdoutJson({ continue: true });
}

if (runningAsScript()) main();
