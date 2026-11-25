#!/usr/bin/env node
/**
 * Claude Code / VS Code Copilot — UserPromptSubmit
 * Stamp slash command for the shared token-usage log.
 * Script commands (/quality-gate, /check, /ship, /commit, /qa affected|cd|report, /help, setup and sync)
 * are decided and run here, like Cursor beforeSubmitPrompt, so they never reach the model.
 * If Copilot debug file logging is OFF, inject a short enable hint (additionalContext).
 *
 * Writes: .cursor/token-usage/current.json
 * Config: .claude/settings.json  and/or  .github/hooks/token-usage.json
 */
import { classifyPrompt, resolveBlocked } from './token-usage-before-prompt.mjs';
import {
  detectSlashCommand,
  formatCopilotDebugEnableHint,
  isCopilotTranscriptPath,
  readCopilotDebugFileLoggingSetting,
  readCurrent,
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

  // Same decision as Cursor: script commands never reach the model.
  const decision = classifyPrompt(prompt, readCurrent());
  if (!decision.continue) {
    const message = resolveBlocked(decision);
    writeStdoutJson({
      decision: 'block',
      reason: message,
      hookSpecificOutput: {
        hookEventName: 'UserPromptSubmit',
        additionalContext: message,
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
