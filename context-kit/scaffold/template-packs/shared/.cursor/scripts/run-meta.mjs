/**
 * Where a script result came from: the branch it ran on. Saved with every last-run result that ends up in a
 * PR description, so results from another branch are reported as stale, never as this PR's checks.
 */
import { spawnSync } from 'node:child_process';

export function currentBranch(cwd = process.cwd()) {
  const r = spawnSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd, encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : null;
}

export function runMeta(cwd = process.cwd()) {
  return { branch: currentBranch(cwd), ranAt: new Date().toISOString() };
}
