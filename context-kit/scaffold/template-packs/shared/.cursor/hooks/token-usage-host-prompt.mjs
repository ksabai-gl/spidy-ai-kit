#!/usr/bin/env node
/**
 * Claude Code / VS Code Copilot — UserPromptSubmit
 * Stamp slash command for the shared token-usage log.
 * Block bare `/quality-gate` (same idea as Cursor beforeSubmitPrompt).
 * If Copilot debug file logging is OFF, inject a short enable hint (additionalContext).
 *
 * Writes: .cursor/token-usage/current.json
 * Config: .claude/settings.json  and/or  .github/hooks/token-usage.json
 */
import {
  detectSlashCommand,
  formatCopilotDebugEnableHint,
  isBareQualityGate,
  isCopilotTranscriptPath,
  qualityGateBlockMessage,
  readCopilotDebugFileLoggingSetting,
  readStdinJson,
  writeCurrent,
  writeStdoutJson,
} from './token-usage-lib.mjs';

try {
  const payload = readStdinJson();
  const prompt = payload.prompt || '';
  const command = detectSlashCommand(prompt);
  const transcriptPath = payload.transcript_path || null;

  if (command) {
    writeCurrent({
      command,
      stamped_at: new Date().toISOString(),
      conversation_id: payload.session_id || payload.conversation_id || null,
      generation_id: payload.generation_id || null,
      prompt_preview: String(prompt).slice(0, 120),
      host: 'claude-or-copilot',
      transcript_path: transcriptPath,
    });
  }

  if (isBareQualityGate(prompt, command)) {
    writeStdoutJson({
      decision: 'block',
      reason: qualityGateBlockMessage(),
      hookSpecificOutput: {
        hookEventName: 'UserPromptSubmit',
        additionalContext: qualityGateBlockMessage(),
      },
    });
    process.exit(0);
  }

  // Optional early hint only when file logging is explicitly OFF (debug panel path).
  // Token metering prefers chatSessions and does not require this setting.
  const dbg = readCopilotDebugFileLoggingSetting();
  if (isCopilotTranscriptPath(transcriptPath) && dbg.enabled === false) {
    writeStdoutJson({
      hookSpecificOutput: {
        hookEventName: 'UserPromptSubmit',
        additionalContext: formatCopilotDebugEnableHint({ includeJson: true }),
      },
    });
    process.exit(0);
  }
} catch {
  // fail open
}

writeStdoutJson({});
