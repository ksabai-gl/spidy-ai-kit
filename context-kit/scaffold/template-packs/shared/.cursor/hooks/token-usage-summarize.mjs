#!/usr/bin/env node
/**
 * Summarize .cursor/token-usage/log.jsonl for /final-report and on-demand checks.
 *
 * Usage:
 *   node .cursor/hooks/token-usage-summarize.mjs
 *   node .cursor/hooks/token-usage-summarize.mjs --command /generate-code --latest
 *
 * --latest prints one command's token rows (when the log has any measured turn):
 *   Tokens (input)         — input_tokens for that turn
 *   Tokens (output)        — output_tokens for that turn
 *   Tokens (this command)  — total for that turn (input+output)
 *
 * Chat total: run without --latest (used by /final-report).
 */
import {
  extractTokensFromCopilotChatSession,
  formatCopilotDebugEnableHint,
  isCopilotTranscriptPath,
  readCopilotDebugFileLoggingSetting,
  readCurrent,
  readLogLines,
  resolveCopilotChatSessionPath,
  summarizeLog,
} from './token-usage-lib.mjs';

function parseArgs(argv) {
  const opts = { command: null, since: null, json: false, latest: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') opts.json = true;
    else if (a === '--latest') opts.latest = true;
    else if (a === '--command' || a === '-c') opts.command = argv[++i];
    else if (a === '--since' || a === '-s') opts.since = argv[++i];
    else if (a === '--help' || a === '-h') opts.help = true;
  }
  return opts;
}

function normalizeCommand(c) {
  if (!c) return null;
  return c.startsWith('/') ? c : `/${c}`;
}

function chatTotal(entries) {
  return entries
    .filter((e) => e.tokens_present)
    .reduce((sum, e) => sum + (e.total_tokens || 0), 0);
}

function chatInput(entries) {
  return entries
    .filter((e) => e.tokens_present)
    .reduce((sum, e) => sum + (e.input_tokens || 0), 0);
}

function chatOutput(entries) {
  return entries
    .filter((e) => e.tokens_present)
    .reduce((sum, e) => sum + (e.output_tokens || 0), 0);
}

function chatCacheRead(entries) {
  return entries
    .filter((e) => e.tokens_present)
    .reduce((sum, e) => sum + (e.cache_read_tokens || 0), 0);
}

function pickLatest(entries, command) {
  const withTokens = entries.filter((e) => e.tokens_present);
  const needle = normalizeCommand(command);
  let last = null;
  if (needle) {
    const forCmd = withTokens.filter((e) => e.command === needle);
    last = forCmd[forCmd.length - 1] || null;
  }
  if (!last && withTokens.length) {
    last = withTokens[withTokens.length - 1];
  }
  return last;
}

function printModelRow(model) {
  if (model && model !== 'default' && !/^agent$/i.test(String(model))) {
    console.log(`| Model / mode | ${model} |`);
  } else if (model === 'default') {
    console.log('| Model / mode | not shown — check model picker (log said default) |');
  }
}

// Optional cache rows — only when the host reported cache fields (Cursor + Claude Code;
// not Copilot). Cache reads are billed far below fresh input on providers with prompt
// caching (e.g. Anthropic: ~10% of base input price for a read, ~125-200% for a write).
// CONFIRMED (Cursor community forum, corroborated independently by a third-party CLI's
// reverse-engineering — see docs/testing/token-usage.md): Cursor's own hook "input_tokens"
// is INCLUSIVE of cache_read_tokens + cache_write_tokens, unlike Anthropic's raw API
// (which reports only the post-breakpoint tail). So the never-cached remainder is
// input - cache_read - cache_write, clamped at zero. Never invent — only compute when
// input is a real number.
function printCacheRows(input, cacheRead, cacheWrite) {
  const cr = typeof cacheRead === 'number' ? cacheRead : 0;
  const cw = typeof cacheWrite === 'number' ? cacheWrite : 0;
  if (cr > 0) {
    console.log(`| Tokens (cache read) | ${cr} |`);
  }
  if (cw > 0) {
    console.log(`| Tokens (cache write) | ${cw} |`);
  }
  if ((cr > 0 || cw > 0) && typeof input === 'number') {
    const fresh = Math.max(input - cr - cw, 0);
    console.log(`| — of which never cached | ${fresh} |`);
  }
}

function printTokenRows({ input, output, total, model, cacheRead, cacheWrite }) {
  printModelRow(model);
  console.log(`| Tokens (input) | ${input} |`);
  console.log(`| Tokens (output) | ${output} |`);
  console.log(`| Tokens (this command) | ${total} |`);
  printCacheRows(input, cacheRead, cacheWrite);
}

/**
 * Copilot: read live chatSessions while the turn is still running (Stop has not
 * appended log.jsonl yet). Prefer this over a stale previous log row.
 */
function tryLiveCopilotTokens(command) {
  const current = readCurrent();
  if (!current) return null;
  const needle = normalizeCommand(command);
  if (needle && current.command && current.command !== needle) return null;
  const transcriptPath = current.transcript_path || null;
  if (!isCopilotTranscriptPath(transcriptPath)) return null;
  const sessionPath = resolveCopilotChatSessionPath(transcriptPath);
  const fromSession = extractTokensFromCopilotChatSession(sessionPath, {
    sinceIso: current.stamped_at || null,
  });
  if (!fromSession) return null;
  return {
    input_tokens: fromSession.input_tokens,
    output_tokens: fromSession.output_tokens,
    total_tokens: fromSession.total_tokens,
    model: fromSession.model || null,
    token_source: 'copilot-chat-session-live',
  };
}

function printLatest(entries, command) {
  // Prefer live Copilot chatSessions (Benchmark runs before Stop appends the log)
  const live = tryLiveCopilotTokens(command);
  if (live) {
    printTokenRows({
      input: live.input_tokens ?? 0,
      output: live.output_tokens ?? 0,
      total: live.total_tokens ?? (live.input_tokens ?? 0) + (live.output_tokens ?? 0),
      model: live.model,
    });
    return;
  }

  const lastMeasured = pickLatest(entries, command);
  const needle = command
    ? command.startsWith('/')
      ? command
      : `/${command}`
    : null;
  const lastAny = needle
    ? [...entries].reverse().find((e) => e.command === needle) || entries[entries.length - 1]
    : entries[entries.length - 1];

  if (!lastMeasured) {
    const cur = readCurrent();
    const needle = normalizeCommand(command);
    if (cur?.command && needle && cur.command === needle) {
      console.log(
        'This slash-command turn is still open — the Stop hook logs tokens after the assistant finishes.',
      );
      console.log(
        'No measured tokens yet (do not invent). Optional after this message completes:',
      );
      console.log(`  node .cursor/hooks/token-usage-summarize.mjs --command ${needle} --latest`);
    } else {
      console.log('No measured token rows in log yet.');
    }
    if (lastAny && lastAny.tokens_present === false) {
      console.log(
        `Hook ran for ${lastAny.command || 'command'} but host sent no usage (${lastAny.omit_reason || lastAny.token_source || 'unknown'}).`,
      );
    }
    const dbg = readCopilotDebugFileLoggingSetting();
    const looksCopilot =
      isCopilotTranscriptPath(lastAny?.transcript_path) ||
      String(lastAny?.source || '').includes('claude-or-copilot') ||
      String(lastAny?.omit_reason || '').includes('copilot') ||
      String(lastAny?.token_source || '').includes('copilot');
    if (looksCopilot) {
      console.log(
        'Copilot: could not read promptTokens from chatSessions yet — finish the turn / confirm Agent hooks, then re-run summarize.',
      );
      if (dbg.enabled === false) {
        console.log('');
        console.log(formatCopilotDebugEnableHint({ includeJson: true }));
      }
    } else if (dbg.enabled === false) {
      console.log('');
      console.log(formatCopilotDebugEnableHint({ includeJson: true }));
    } else {
      console.log('No token rows — do not invent; do not paste Usage Summary.');
      console.log('Cursor: confirm Settings → Hooks are on for this project.');
    }
    process.exit(0);
  }

  printTokenRows({
    input: lastMeasured.input_tokens ?? 0,
    output: lastMeasured.output_tokens ?? 0,
    total: lastMeasured.total_tokens ?? (lastMeasured.input_tokens ?? 0) + (lastMeasured.output_tokens ?? 0),
    model: lastMeasured.model || lastMeasured.model_id || null,
    cacheRead: lastMeasured.cache_read_tokens ?? 0,
    cacheWrite: lastMeasured.cache_write_tokens ?? 0,
  });
}

const opts = parseArgs(process.argv);
if (opts.help) {
  console.log(`Summarize Cursor token-usage log (.cursor/token-usage/log.jsonl)

  --command, -c <name>   Prefer last row for this command (fallback: last measured turn)
  --latest               One command: input, output, this command (no chat total)
  --since, -s <ISO>      Only entries at/after this time
  --json                 Machine-readable
`);
  process.exit(0);
}

const entries = readLogLines();
const withTokens = entries.filter((e) => e.tokens_present);

if (opts.latest) {
  if (opts.json) {
    const last = pickLatest(entries, opts.command);
    console.log(
      JSON.stringify(
        {
          this_command: last,
          input_tokens: last?.input_tokens ?? 0,
          output_tokens: last?.output_tokens ?? 0,
          this_command_total: last?.total_tokens ?? 0,
          chat_total: chatTotal(entries),
          chat_input: chatInput(entries),
          chat_output: chatOutput(entries),
        },
        null,
        2,
      ),
    );
  } else {
    printLatest(entries, opts.command);
  }
  process.exit(0);
}

const summary = summarizeLog(withTokens, {
  command: opts.command,
  since: opts.since,
});

if (opts.json) {
  console.log(
    JSON.stringify(
      {
        log_entries: entries.length,
        entries_with_tokens: withTokens.length,
        chat_total: chatTotal(entries),
        chat_input: chatInput(entries),
        chat_output: chatOutput(entries),
        by_command: summary,
      },
      null,
      2,
    ),
  );
  process.exit(0);
}

if (summary.length === 0) {
  console.log('No measured token rows in .cursor/token-usage/log.jsonl');
  console.log('No token rows — do not invent numbers.');
  process.exit(0);
}

console.log('| Command | Turns | Input | Output | Total | Cache read | Never cached |');
console.log('|---------|------:|------:|-------:|------:|-----------:|-------------:|');
for (const row of summary) {
  const cacheRead = row.cache_read_tokens || 0;
  const cacheWrite = row.cache_write_tokens || 0;
  const neverCached = Math.max(row.input_tokens - cacheRead - cacheWrite, 0);
  console.log(
    `| ${row.command} | ${row.turns} | ${row.input_tokens} | ${row.output_tokens} | ${row.total_tokens} | ${cacheRead} | ${neverCached} |`,
  );
}
const totalCacheRead = chatCacheRead(entries);
const totalCacheWrite = entries
  .filter((e) => e.tokens_present)
  .reduce((sum, e) => sum + (e.cache_write_tokens || 0), 0);
const totalNeverCached = Math.max(chatInput(entries) - totalCacheRead - totalCacheWrite, 0);
console.log(
  `| **chat total** | ${withTokens.length} | **${chatInput(entries)}** | **${chatOutput(entries)}** | **${chatTotal(entries)}** | **${totalCacheRead}** | **${totalNeverCached}** |`,
);
console.log('');
console.log(
  '"Input" is Cursor\'s own total, INCLUSIVE of cache read/write (confirmed: Cursor forum + independent third-party reverse-engineering — not Anthropic\'s raw API convention, which excludes cache). "Never cached" = Input - cache read - cache write; that portion alone paid full fresh price. Cache read is billed ~10% of fresh price on most Claude models; cache write costs ~125-200% of fresh (one-time, pays off once read back).',
);
const withAgents = entries.filter((e) => e.tokens_present && typeof e.subagent_total_tokens === 'number');
if (withAgents.length) {
  const agentTotal = withAgents.reduce((sum, e) => sum + e.subagent_total_tokens, 0);
  console.log(`Sub-agents (included in the totals above): ${agentTotal} tokens over ${withAgents.length} turn(s) — Claude Code only; Cursor and Copilot: use the tool's own usage view for agent turns.`);
}
console.log('Source: `.cursor/token-usage/log.jsonl` (not Usage Summary).');
console.log('One command: --latest --command /<name>');
