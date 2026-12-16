#!/usr/bin/env node
/**
 * Paths for code review reports.
 */
import os from 'node:os';
import path from 'node:path';

/** Central directory where all review reports are stored. */
export function centralReportsDir() {
  const env = process.env;
  const home = env.AI_KIT_HOME || path.join(os.homedir(), '.ai-kit');
  return path.join(home, 'review-reports');
}

export default { centralReportsDir };
