/**
 * Shared helpers for per-command token logging (Cursor hooks).
 * Logs live under .cursor/token-usage/ (gitignored except README).
 */
import fs from 'node:fs';
import path from 'node:path';

export const USAGE_DIR = '.cursor/token-usage';
export const CURRENT_FILE = path.join(USAGE_DIR, 'current.json');
export const LOG_FILE = path.join(USAGE_DIR, 'log.jsonl');
export const LAST_TURN_FILE = path.join(USAGE_DIR, 'last-turn.json');

/** Known kit slash commands — used to stamp the active command from the prompt. */
export const KNOWN_COMMANDS = [
  'analyze-ticket',
  'analyze-repo',
  'cross-repo-ticket',
  'verify-ui',
  'commit',
  'create-sdr',
  'refine-analysis',
  'update-context',
  'setup-context',
  'sync-context',
  'sync-context-all',
  'generate-code',
  'generate-unit-tests',
  'generate-integration-tests',
  'generate-e2e-tests',
  'verify-ui',
  'quality-gate',
  'code-review',
  'final-report',
  'commit',
  'push-code',
  'create-pr',
  'address-review',
  'rollback-last',
  'help',
];

export function ensureUsageDir(cwd = process.cwd()) {
  const dir = path.join(cwd, USAGE_DIR);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function readStdinJson() {
  const raw = fs.readFileSync(0, 'utf8').trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return { _parse_error: true, _raw: raw.slice(0, 200) };
  }
}

export function writeStdoutJson(obj) {
  process.stdout.write(JSON.stringify(obj ?? {}));
}

/** Extract `/command-name` from the start or first line of a prompt. */
export function detectSlashCommand(prompt) {
  if (!prompt || typeof prompt !== 'string') return null;
  const text = prompt.trim();
  const known = KNOWN_COMMANDS.map((c) => c.replace(/-/g, '\\-')).join('|');
  const re = new RegExp(`(?:^|\\n)\\s*/(${known})(?![\\w-])`, 'i');
  const m = text.match(re);
  if (m) return `/${m[1].toLowerCase()}`;
  const any = text.match(/(?:^|\n)\s*\/([a-z][a-z0-9-]{1,40})(?![\w-])/i);
  return any ? `/${any[1].toLowerCase()}` : null;
}

export function readCurrent(cwd = process.cwd()) {
  const file = path.join(cwd, CURRENT_FILE);
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

export function writeCurrent(data, cwd = process.cwd()) {
  ensureUsageDir(cwd);
  fs.writeFileSync(path.join(cwd, CURRENT_FILE), `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

export function appendLog(entry, cwd = process.cwd()) {
  ensureUsageDir(cwd);
  fs.appendFileSync(path.join(cwd, LOG_FILE), `${JSON.stringify(entry)}\n`, 'utf8');
}

export function writeLastTurn(entry, cwd = process.cwd()) {
  ensureUsageDir(cwd);
  fs.writeFileSync(
    path.join(cwd, LAST_TURN_FILE),
    `${JSON.stringify(entry, null, 2)}\n`,
    'utf8',
  );
}

export function readLastTurn(cwd = process.cwd()) {
  const file = path.join(cwd, LAST_TURN_FILE);
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

/** Pick token fields from whatever Cursor put on the hook payload. */
export function extractTokens(payload) {
  if (!payload || typeof payload !== 'object') return null;
  const nested = payload.token_usage || payload.tokenUsage || payload.usage || {};
  const pick = (...keys) => {
    for (const k of keys) {
      const v = payload[k] ?? nested[k];
      if (typeof v === 'number' && Number.isFinite(v)) return v;
    }
    return undefined;
  };
  const input = pick('input_tokens', 'inputTokens');
  const output = pick('output_tokens', 'outputTokens');
  const cacheRead = pick('cache_read_tokens', 'cacheReadTokens');
  const cacheWrite = pick('cache_write_tokens', 'cacheWriteTokens');
  const reasoning = pick('reasoning_tokens', 'reasoningTokens');
  const totalReported = pick('total_tokens', 'totalTokens');
  if (
    input == null &&
    output == null &&
    cacheRead == null &&
    cacheWrite == null &&
    totalReported == null
  ) {
    return null;
  }
  // Benchmark "this command" = input + output only (never add cache_read — that
  // double-counts context already in input). Ignore host total_tokens if it
  // looks like input+output+cache (larger than input+output).
  const io = [input, output]
    .filter((n) => typeof n === 'number')
    .reduce((a, b) => a + b, 0);
  let commandTokens = io;
  if (typeof totalReported === 'number' && totalReported > 0) {
    // Use host total only when it is not clearly input+cache inflated
    if (totalReported <= io + (output ?? 0) || totalReported <= io * 1.05) {
      commandTokens = totalReported;
    } else if (io > 0) {
      commandTokens = io;
    } else {
      commandTokens = totalReported;
    }
  }
  return {
    input_tokens: input ?? 0,
    output_tokens: output ?? 0,
    cache_read_tokens: cacheRead ?? 0,
    cache_write_tokens: cacheWrite ?? 0,
    reasoning_tokens: reasoning,
    total_tokens: commandTokens,
  };
}

export function readLogLines(cwd = process.cwd()) {
  const file = path.join(cwd, LOG_FILE);
  if (!fs.existsSync(file)) return [];
  return fs
    .readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      try {
        return JSON.parse(l);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

export function summarizeLog(entries, { command, since } = {}) {
  let rows = entries;
  if (command) {
    const needle = command.startsWith('/') ? command : `/${command}`;
    rows = rows.filter((e) => e.command === needle);
  }
  if (since) {
    const t = Date.parse(since);
    if (!Number.isNaN(t)) rows = rows.filter((e) => Date.parse(e.ts) >= t);
  }
  const byCommand = new Map();
  for (const e of rows) {
    const key = e.command || '(unstamped)';
    const agg = byCommand.get(key) || {
      command: key,
      turns: 0,
      input_tokens: 0,
      output_tokens: 0,
      cache_read_tokens: 0,
      cache_write_tokens: 0,
      total_tokens: 0,
      models: new Set(),
    };
    agg.turns += 1;
    agg.input_tokens += e.input_tokens || 0;
    agg.output_tokens += e.output_tokens || 0;
    agg.cache_read_tokens += e.cache_read_tokens || 0;
    agg.cache_write_tokens += e.cache_write_tokens || 0;
    agg.total_tokens += e.total_tokens || 0;
    if (e.model) agg.models.add(e.model);
    byCommand.set(key, agg);
  }
  return [...byCommand.values()].map((a) => ({
    ...a,
    models: [...a.models].join(', ') || '—',
  }));
}
