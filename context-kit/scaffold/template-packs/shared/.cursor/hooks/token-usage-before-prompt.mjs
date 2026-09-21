#!/usr/bin/env node
/**
 * beforeSubmitPrompt —
 * 1) Stamp slash command for token-usage log
 * 2) Block bare terminal-only commands so Cursor does NOT call the model
 *    (avoids 100k–300k history tax). User runs the script in the IDE terminal.
 *
 * Allow the Agent when the prompt is more than the bare command
 * (e.g. pasted gate output, or "run it").
 */
import {
  detectSlashCommand,
  readStdinJson,
  writeCurrent,
  writeStdoutJson,
} from './token-usage-lib.mjs';

/** Commands that are script-first; bare invoke should not start an Agent turn. */
const TERMINAL_FIRST = new Set(['/quality-gate']);

function isBareTerminalCommand(prompt, command) {
  if (!command || !TERMINAL_FIRST.has(command)) return false;
  const text = String(prompt || '').trim();
  // Bare: only the slash command (optional ticket/args that are just words without "run" or paste)
  // Allow if user clearly wants agent: run it, paste of report, done, etc.
  const allowHints =
    /\b(run it|yes run|go ahead and run|done\b|gate:\s*(pass|fail)|nothing to gate|# quality gate|exit code)/i;
  if (allowHints.test(text)) return false;
  // Strip the command name; if almost nothing left → bare
  const rest = text
    .replace(new RegExp(`^/?${command.slice(1)}\\b`, 'i'), '')
    .replace(/^\s*\/quality-gate\b/i, '')
    .trim();
  // Allow short ticket keys only still counts as "bare" for gate (no need for agent)
  if (!rest) return true;
  if (/^[A-Z][A-Z0-9]+-\d+$/i.test(rest) && rest.length < 20) return true;
  // Longer leftover = user pasted or instructed → allow agent
  return rest.length < 8;
}

function blockMessage(command) {
  if (command === '/quality-gate') {
    return [
      'Blocked `/quality-gate` Agent turn to save tokens (chat history would be re-sent to the model).',
      '',
      'Run this in the IDE terminal (repo root) — ~0 model tokens:',
      '',
      '  node .cursor/scripts/run-quality-gate.mjs --base master',
      '',
      'Then either:',
      '  • Use the terminal output as your evidence, or',
      '  • Paste the output in chat with: /quality-gate done',
      '  • Or type: /quality-gate run it   (Agent runs it — still costs history tokens)',
      '',
      'Tip: paste/results in a new empty chat if you need the Agent to interpret without history tax.',
    ].join('\n');
  }
  return `Blocked ${command} Agent turn to save tokens. Run the matching script in the IDE terminal instead.`;
}

try {
  const payload = readStdinJson();
  const prompt = payload.prompt || '';
  const command = detectSlashCommand(prompt);

  if (command) {
    writeCurrent({
      command,
      stamped_at: new Date().toISOString(),
      conversation_id: payload.conversation_id || payload.session_id || null,
      generation_id: payload.generation_id || null,
      prompt_preview: String(prompt).slice(0, 120),
    });
  }

  if (isBareTerminalCommand(prompt, command)) {
    writeStdoutJson({
      continue: false,
      user_message: blockMessage(command),
    });
    process.exit(0);
  }
} catch {
  // fail open
}

writeStdoutJson({ continue: true });
