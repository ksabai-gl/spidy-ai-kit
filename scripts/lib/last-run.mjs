/**
 * The folder where kit scripts keep their last result in a repo: <repo>/.cursor/last-run/.
 * It ignores itself (a .gitignore with "*"), so the results never show up in `git status` or a commit, even in a
 * repo whose own .gitignore does not list .cursor/.
 */
import fs from 'node:fs';
import path from 'node:path';

export function lastRunDir(root = process.cwd()) {
  const dir = path.join(root, '.cursor', 'last-run');
  fs.mkdirSync(dir, { recursive: true });
  const ignore = path.join(dir, '.gitignore');
  try {
    if (!fs.existsSync(ignore)) fs.writeFileSync(ignore, '# Kit results (AI kit): never committed.\n*\n');
  } catch {
    /* read-only folder: the result itself still gets written or fails on its own */
  }
  return dir;
}
