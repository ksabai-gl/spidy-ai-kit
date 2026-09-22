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
import { readLogLines, summarizeLog } from './token-usage-lib.mjs';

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

function printLatest(entries, command) {
  const last = pickLatest(entries, command);

  if (!last) {
    console.log('No measured token rows in log yet.');
    console.log('Omit Tokens rows from Benchmark — do not invent; do not paste Usage Summary.');
    process.exit(0);
  }

  const input = last.input_tokens ?? 0;
  const output = last.output_tokens ?? 0;
  const cmdTotal = last.total_tokens ?? input + output;
  const model = last.model || last.model_id || null;

  if (model && model !== 'default' && !/^agent$/i.test(String(model))) {
    console.log(`| Model / mode | ${model} |`);
  } else if (model === 'default') {
    console.log('| Model / mode | not shown — check model picker (log said default) |');
  }
  console.log(`| Tokens (input) | ${input} |`);
  console.log(`| Tokens (output) | ${output} |`);
  console.log(`| Tokens (this command) | ${cmdTotal} |`);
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
