#!/usr/bin/env node
/**
 * Summarize .cursor/token-usage/log.jsonl for Benchmark / /final-report.
 *
 * Usage:
 *   node .cursor/hooks/token-usage-summarize.mjs
 *   node .cursor/hooks/token-usage-summarize.mjs --command /generate-code --latest
 *
 * --latest prints two Benchmark rows:
 *   Tokens (this command)  — last completed stop for that command (input+output)
 *   Tokens (chat total)    — sum of all measured turns in the log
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

function printLatest(entries, command) {
  const withTokens = entries.filter((e) => e.tokens_present);
  let rows = withTokens;
  const needle = normalizeCommand(command);
  if (needle) rows = rows.filter((e) => e.command === needle);
  const last = rows[rows.length - 1];
  const total = chatTotal(entries);

  if (!last) {
    if (total > 0) {
      console.log(`| Tokens (this command) | omit — no log row for ${needle || 'command'} yet |`);
      console.log(`| Tokens (chat total) | ${total} |`);
    } else {
      console.log('No measured token rows in log yet.');
      console.log('Omit both Tokens rows — do not invent; do not paste Usage Summary chat totals as this command.');
    }
    process.exit(0);
  }

  console.log(`| Tokens (this command) | ${last.total_tokens ?? 0} |`);
  console.log(`| Tokens (chat total) | ${total} |`);
}

const opts = parseArgs(process.argv);
if (opts.help) {
  console.log(`Summarize Cursor token-usage log (.cursor/token-usage/log.jsonl)

  --command, -c <name>   Filter (with or without leading /)
  --latest               Benchmark rows: this command + chat total
  --since, -s <ISO>      Only entries at/after this time
  --json                 Machine-readable
`);
  process.exit(0);
}

const entries = readLogLines();
const withTokens = entries.filter((e) => e.tokens_present);

if (opts.latest) {
  if (opts.json) {
    let rows = withTokens;
    const needle = normalizeCommand(opts.command);
    if (needle) rows = rows.filter((e) => e.command === needle);
    const last = rows[rows.length - 1] || null;
    console.log(
      JSON.stringify(
        {
          this_command: last,
          chat_total: chatTotal(entries),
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

console.log('| Command | Turns | Tokens |');
console.log('|---------|------:|-------:|');
for (const row of summary) {
  console.log(`| ${row.command} | ${row.turns} | ${row.total_tokens} |`);
}
const total = chatTotal(entries);
console.log(`| **chat total** | ${withTokens.length} | **${total}** |`);
console.log('');
console.log('Source: `.cursor/token-usage/log.jsonl` (input+output per turn; not Usage Summary).');
console.log('For Benchmark: --latest --command /<name>');
