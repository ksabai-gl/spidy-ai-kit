import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { onPrompt, onStop, reportMarkdown, summarize } from '../hooks/token-meter.mjs';

const HOOK = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'hooks', 'token-meter.mjs');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'aikit-meter-'));

function transcript(dir, rows) {
  const f = path.join(dir, 'session.jsonl');
  fs.writeFileSync(f, rows.map((r) => JSON.stringify(r)).join('\n'));
  return f;
}
const msg = (id, iso, usage, extra = {}) => ({ timestamp: iso, message: { id, model: 'claude-x', usage }, ...extra });

test('prompt + stop: one log line per turn, only this turn counted, sub-agents included, no prompt text stored', () => {
  const home = tmp();
  const env = { ...process.env, AI_KIT_HOME: home };
  const tx = transcript(home, [
    msg('old', '2026-12-08T09:00:00Z', { input_tokens: 999, output_tokens: 999 }),
    msg('a', '2026-12-08T10:00:05Z', {
      input_tokens: 10,
      cache_read_input_tokens: 1000,
      cache_creation_input_tokens: 200,
      output_tokens: 50
    }),
    msg('b', '2026-12-08T10:00:09Z', { input_tokens: 5, output_tokens: 20 }, { isSidechain: true })
  ]);
  const payload = {
    session_id: 'abc',
    prompt: '/pr-code-review 22 secret-words',
    transcript_path: tx,
    cwd: 'C:/work/kc-app-testing'
  };
  onPrompt(payload, env, new Date('2026-12-08T10:00:00Z'));
  const e = onStop(payload, env, new Date('2026-12-08T10:01:00Z'));
  assert.equal(e.command, '/pr-code-review');
  assert.equal(e.repo, 'kc-app-testing');
  assert.equal(e.processed, 10 + 1000 + 200 + 50 + 5 + 20);
  assert.equal(e.subagent, 25);
  assert.equal(e.seconds, 60);
  const log = fs.readFileSync(path.join(home, 'token-usage', 'log.jsonl'), 'utf8');
  assert.equal(log.trim().split('\n').length, 1);
  assert.doesNotMatch(log, /secret-words/, 'prompt text is never logged');

  // A follow-up prompt without a command is stamped as a follow-up; with no new usage nothing is logged.
  const st = onPrompt({ ...payload, prompt: 'yes pdf' }, env, new Date('2026-12-08T10:02:00Z'));
  assert.equal(st.followUpOf, '/pr-code-review');
  assert.equal(onStop(payload, env, new Date('2026-12-08T10:03:00Z')), null);
  fs.rmSync(home, { recursive: true, force: true });
});

test('summarize groups by command, follow-ups included, and the report splits cache reads from new input', () => {
  const now = new Date('2026-12-08T12:00:00Z');
  const rows = summarize(
    [
      {
        time: '2026-12-08T10:00:00Z',
        command: '/pr-code-review',
        processed: 1000,
        cacheRead: 800,
        input: 50,
        cacheWrite: 50,
        output: 100,
        subagent: 0
      },
      {
        time: '2026-12-08T10:05:00Z',
        command: null,
        followUpOf: '/pr-code-review',
        processed: 500,
        cacheRead: 400,
        input: 50,
        cacheWrite: 0,
        output: 50,
        subagent: 0
      },
      {
        time: '2026-12-08T11:00:00Z',
        command: '/check',
        processed: 100,
        cacheRead: 0,
        input: 90,
        cacheWrite: 0,
        output: 10,
        subagent: 0
      },
      { time: '2026-10-01T00:00:00Z', command: '/old', processed: 9999 }
    ],
    { days: 30, now }
  );
  assert.deepEqual(
    rows.map((r) => [r.command, r.runs, r.turns, r.processed, r.perRun]),
    [
      ['/pr-code-review', 1, 2, 1500, 1500],
      ['/check', 1, 1, 100, 100]
    ]
  );
  const md = reportMarkdown(rows, 30);
  assert.match(md, /\| \/pr-code-review \| 1 \| 2 \| 2k \| 2k \| 1k \| 1k \| 150 \| 150 \| 0 \|/);
  assert.match(reportMarkdown([], 7), /No measured turns in the last 7 days/);
});

test('hook process never fails or prints, even on bad input; --report reads the log', () => {
  const home = tmp();
  const env = { ...process.env, AI_KIT_HOME: home };
  for (const ev of ['prompt', 'stop']) {
    const r = spawnSync('node', [HOOK, '--event', ev], { input: 'not json', encoding: 'utf8', env });
    assert.equal(r.status, 0);
    assert.equal(r.stdout, '');
  }
  fs.mkdirSync(path.join(home, 'token-usage'), { recursive: true });
  fs.writeFileSync(
    path.join(home, 'token-usage', 'log.jsonl'),
    `${JSON.stringify({ time: new Date().toISOString(), command: '/qa', processed: 4000, cacheRead: 3000, input: 500, cacheWrite: 0, output: 500, subagent: 0 })}\n`
  );
  const rep = spawnSync('node', [HOOK, '--report'], { encoding: 'utf8', env });
  assert.equal(rep.status, 0);
  assert.match(rep.stdout, /\| \/qa \| 1 \| 1 \| 4k \|/);
  fs.rmSync(home, { recursive: true, force: true });
});

test('a reply written as several transcript rows is counted once, with its final output count', async () => {
  const { extractTokensFromTranscript } = await import('../hooks/token-usage-lib.mjs');
  const fsm = await import('node:fs');
  const osm = await import('node:os');
  const pathm = await import('node:path');
  const f = pathm.join(fsm.mkdtempSync(pathm.join(osm.tmpdir(), 'tm-')), 't.jsonl');
  const row = (id, o) =>
    JSON.stringify({
      message: {
        id,
        model: 'm',
        usage: { input_tokens: 10, output_tokens: o, cache_read_input_tokens: 1000, cache_creation_input_tokens: 50 }
      }
    });
  fsm.writeFileSync(f, [row('a', 1), row('a', 1), row('a', 300), row('b', 20)].join('\n'));
  const t = extractTokensFromTranscript(f);
  assert.deepEqual([t.input_tokens, t.output_tokens, t.cache_read_tokens, t.cache_write_tokens], [20, 320, 2000, 100]);
});
