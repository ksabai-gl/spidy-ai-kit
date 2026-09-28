#!/usr/bin/env node
/**
 * Summarize .cursor/token-usage/log.jsonl for Benchmark / /final-report.
 *
 * Usage:
 *   node .cursor/hooks/token-usage-summarize.mjs
 *   node .cursor/hooks/token-usage-summarize.mjs --command /generate-code --latest
 *
 * --latest prints Benchmark token rows (when the log has any measured turn):
 *   Tokens (input)         — input_tokens for that turn
 *   Tokens (output)        — output_tokens for that turn
 *   Tokens (this command)  — total for that turn (input+output)
 *
 * Chat total is NOT in per-command Benchmark — use full summarize / /final-report.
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

function printTokenRows({ input, output, total, model }) {
  if (model && model !== 'default' && !/^agent$/i.test(String(model))) {
    console.log(`| Model / mode | ${model} |`);
  } else if (model === 'default') {
    console.log('| Model / mode | not shown — check model picker (log said default) |');
  }
  console.log(`| Tokens (input) | ${input} |`);
  console.log(`| Tokens (output) | ${output} |`);
  console.log(`| Tokens (this command) | ${total} |`);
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
        'For Benchmark now: omit all Tokens rows (do not invent). Optional after this message completes:',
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
      console.log('Omit Tokens rows from Benchmark — do not invent; do not paste Usage Summary.');
      console.log('Cursor: confirm Settings → Hooks are on for this project.');
    }
    process.exit(0);
  }

  printTokenRows({
    input: lastMeasured.input_tokens ?? 0,
    output: lastMeasured.output_tokens ?? 0,
    total: lastMeasured.total_tokens ?? (lastMeasured.input_tokens ?? 0) + (lastMeasured.output_tokens ?? 0),
    model: lastMeasured.model || lastMeasured.model_id || null,
  });
}

const opts = parseArgs(process.argv);
if (opts.help) {
  console.log(`Summarize Cursor token-usage log (.cursor/token-usage/log.jsonl)

  --command, -c <name>   Prefer last row for this command (fallback: last measured turn)
  --latest               Benchmark rows: input, output, this command (no chat total)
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
  console.log('Omit Tokens from Benchmark — do not invent numbers.');
  process.exit(0);
}

console.log('| Command | Turns | Input | Output | Total |');
console.log('|---------|------:|------:|-------:|------:|');
for (const row of summary) {
  console.log(
    `| ${row.command} | ${row.turns} | ${row.input_tokens} | ${row.output_tokens} | ${row.total_tokens} |`,
  );
}
console.log(
  `| **chat total** | ${withTokens.length} | **${chatInput(entries)}** | **${chatOutput(entries)}** | **${chatTotal(entries)}** |`,
);
console.log('');
console.log('Source: `.cursor/token-usage/log.jsonl` (not Usage Summary).');
console.log('For Benchmark: --latest --command /<name>');
