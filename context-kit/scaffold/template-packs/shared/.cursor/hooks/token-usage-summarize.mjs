#!/usr/bin/env node
/**
 * Summarize .cursor/token-usage/log.jsonl for Benchmark / /final-report.
 *
 * Usage:
 *   node .cursor/hooks/token-usage-summarize.mjs
 *   node .cursor/hooks/token-usage-summarize.mjs --command /generate-code --latest
 *
 * --latest prints two Benchmark rows (always numbers when the log has any measured turn):
 *   Tokens (this command)  — last completed stop for that command (input+output)
 *   Tokens (chat total)    — sum of all measured turns in the log
 *
 * If this command has no row yet but earlier turns do, falls back to the last
 * measured turn for "this command" so Benchmark still shows numbers (activity-kit style).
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
  const total = chatTotal(entries);
  const needle = normalizeCommand(command);

  let last = null;
  if (needle) {
    const forCmd = withTokens.filter((e) => e.command === needle);
    last = forCmd[forCmd.length - 1] || null;
  }
  // Fallback: last measured turn in the log (so Benchmark is never blank when log has data)
  if (!last && withTokens.length) {
    last = withTokens[withTokens.length - 1];
  }

  if (!last) {
    console.log('No measured token rows in log yet.');
    console.log('Omit both Tokens rows from Benchmark — do not invent; do not paste Usage Summary.');
    process.exit(0);
  }

  console.log(`| Tokens (this command) | ${last.total_tokens ?? 0} |`);
  console.log(`| Tokens (chat total) | ${total} |`);
}

const opts = parseArgs(process.argv);
if (opts.help) {
  console.log(`Summarize Cursor token-usage log (.cursor/token-usage/log.jsonl)

  --command, -c <name>   Prefer last row for this command (fallback: last measured turn)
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
    const needle = normalizeCommand(opts.command);
    let last = null;
    if (needle) {
      const forCmd = withTokens.filter((e) => e.command === needle);
      last = forCmd[forCmd.length - 1] || null;
    }
    if (!last && withTokens.length) last = withTokens[withTokens.length - 1];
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
