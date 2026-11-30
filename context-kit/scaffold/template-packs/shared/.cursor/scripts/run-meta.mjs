/**
 * Where a script result came from: the branch it ran on. Saved with every last-run result that ends up in a
 * PR description, so results from another branch are reported as stale, never as this PR's checks.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export function currentBranch(cwd = process.cwd()) {
  const r = spawnSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd, encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : null;
}

export function runMeta(cwd = process.cwd()) {
  return { branch: currentBranch(cwd), ranAt: new Date().toISOString() };
}

/**
 * Ticket or test-case key in a branch name, upper-cased: `feature/ATS-40-save` → ATS-40,
 * `fix/txte-t45-login` → TXTE-T45 (Zephyr-style test-case keys). Needs two letters first, so `v1-2` is not one.
 */
export function ticketKey(branch) {
  const m = String(branch || '').match(/(?<![A-Za-z0-9])([A-Za-z]{2,}[A-Za-z0-9]*-T?\d+)(?![A-Za-z])/i);
  return m ? m[1].toUpperCase() : null;
}

/** True for a test-case key (ATS-T123), which is not a Jira issue and has no /browse/ page. */
export function isTestCaseKey(key) {
  return /-T\d+$/i.test(String(key || ''));
}

/**
 * The branch PRs go to: `prBase` from .ai-kit.json or the scaffold profile, else the remote's default branch
 * (origin/HEAD), else the first of master / main / develop that exists. Used whenever --base is not given.
 */
export function defaultBase(cwd = process.cwd()) {
  for (const rel of ['.ai-kit.json', path.join('.scaffold-ai-context', 'profile.json')]) {
    try {
      const json = JSON.parse(fs.readFileSync(path.join(cwd, rel), 'utf8'));
      const value = String(json.prBase || json.baseBranch || '').trim();
      if (value && !value.includes('CONFIRM')) return value;
    } catch { /* next */ }
  }
  const git = (args) => {
    const r = spawnSync('git', args, { cwd, encoding: 'utf8' });
    return r.status === 0 ? r.stdout.trim() : '';
  };
  const head = git(['symbolic-ref', 'refs/remotes/origin/HEAD']).replace('refs/remotes/origin/', '');
  if (head) return head;
  for (const b of ['origin/master', 'origin/main', 'origin/develop', 'master', 'main', 'develop']) {
    if (git(['rev-parse', '--verify', '--quiet', b])) return b.replace(/^origin\//, '');
  }
  return 'master';
}

/**
 * A git ref for comparisons: the branch itself when it exists locally, else `origin/<branch>` (a fresh clone
 * often has only the remote-tracking one). Bare names stay for PR APIs; use this for diff / merge-base.
 */
export function gitRef(base, cwd = process.cwd()) {
  const ok = (ref) => spawnSync('git', ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`], { cwd, encoding: 'utf8' }).status === 0;
  if (!base || ok(base)) return base;
  if (!String(base).startsWith('origin/') && ok(`origin/${base}`)) return `origin/${base}`;
  return base;
}
