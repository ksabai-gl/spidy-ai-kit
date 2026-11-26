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
import { classifyPrompt, nextCurrent, resolveBlocked } from './token-usage-before-prompt.mjs';
import {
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
  const transcriptPath = payload.transcript_path || null;

  // Same decision as Cursor: resolve first (plain phrases, aliases, retry), then save the state.
  const prev = readCurrent();
  const decision = classifyPrompt(prompt, prev);
  const state = nextCurrent(prev, decision, prompt, {
    conversation_id: payload.session_id || payload.conversation_id || null,
    generation_id: payload.generation_id || null,
    host: 'claude-or-copilot',
    transcript_path: transcriptPath,
  });
  if (state) writeCurrent(state);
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
