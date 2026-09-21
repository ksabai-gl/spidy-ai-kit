#!/usr/bin/env node
/**
 * stop — append parent-turn token usage (when Cursor provides it) to log.jsonl.
 * Also writes last-turn.json for quick read. Fail-open; no follow-up.
 *
 * Note: Cursor docs list only status/loop_count on stop; IDE builds often also
 * send input_tokens / output_tokens / cache_* (forum-confirmed). We accept both.
 * Subagent tokens are usually excluded — see docs/testing/token-usage.md.
 */
import {
  appendLog,
  extractTokens,
  readCurrent,
  readStdinJson,
  writeLastTurn,
  writeStdoutJson,
} from './token-usage-lib.mjs';

try {
  const payload = readStdinJson();
  const tokens = extractTokens(payload);
  const current = readCurrent();
  const entry = {
    ts: new Date().toISOString(),
    command: current?.command || null,
    conversation_id:
      payload.conversation_id || current?.conversation_id || payload.session_id || null,
    generation_id: payload.generation_id || null,
    model: payload.model || payload.model_id || null,
    status: payload.status || null,
    loop_count: payload.loop_count ?? null,
    source: 'cursor-hook-stop',
    tokens_present: Boolean(tokens),
  };
  if (tokens) Object.assign(entry, tokens);
  // Always log a turn row so /final-report can show "logged but no token fields"
  // when the host omitted usage — still never invent numbers.
  appendLog(entry);
  writeLastTurn(entry);
} catch {
  // fail open
}

writeStdoutJson({});
