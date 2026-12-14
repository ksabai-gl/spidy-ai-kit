// Setup step of the did-not-run self-test: fails when SELFTEST_SETUP_FAIL=1. Run only by tests/recorder.test.mjs.
import { test } from '@playwright/test';

test('authenticate once', () => {
  if (process.env.SELFTEST_SETUP_FAIL === '1') throw new Error('login failed on purpose');
});
