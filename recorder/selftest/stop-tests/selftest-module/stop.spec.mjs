// "Stop after current tests" self-test. Run only by tests/recorder.test.mjs (never part of the suite).
// SELFTEST_STOP_PATH: where TC-STOP-002 writes the stop file on its first attempt (left unset: it writes nothing).
import fs from 'node:fs';
import { setTimeout as pause } from 'node:timers/promises';
import { test, expect } from '@playwright/test';

test('TC-STOP-001 passes before the stop', () => {
  expect(1).toBe(1);
});

// eslint-disable-next-line no-empty-pattern -- Playwright requires a destructured first argument
test('TC-STOP-002 asks for the stop, fails once, then passes on the retry', async ({}, testInfo) => {
  const file = process.env.SELFTEST_STOP_PATH;
  if (file && testInfo.retry === 0) fs.writeFileSync(file, 'stop\n');
  // Long enough for the watcher to see the file while this TC is still running.
  await pause(800);
  expect(testInfo.retry).toBe(1);
});

test('TC-STOP-003 would start after the stop', async () => {
  await pause(1500);
  expect(1).toBe(1);
});

test('TC-STOP-004 never starts after a stop', () => {
  expect(1).toBe(1);
});

test('TC-STOP-005 never starts after a stop', () => {
  expect(1).toBe(1);
});
