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
  isBareQualityGate,
  qualityGateBlockMessage,
  readStdinJson,
  writeCurrent,
  writeStdoutJson,
} from './token-usage-lib.mjs';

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
      host: 'cursor',
    });
  }

  if (isBareQualityGate(prompt, command)) {
    writeStdoutJson({
      continue: false,
      user_message: qualityGateBlockMessage(),
    });
    process.exit(0);
  }
} catch {
  // fail open
}

writeStdoutJson({ continue: true });
