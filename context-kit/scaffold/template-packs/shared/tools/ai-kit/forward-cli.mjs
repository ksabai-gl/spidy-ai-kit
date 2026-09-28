/**
 * Run a sibling script in tools/ai-kit/ (IDE-neutral integration kit).
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KIT_DIR = path.dirname(fileURLToPath(import.meta.url));

export function kitScriptPath(name) {
  return path.join(KIT_DIR, name);
}

export function forwardKitScript(scriptName, argv = process.argv) {
  const script = kitScriptPath(scriptName);
  if (!fs.existsSync(script)) {
    console.error(`Missing ${script}`);
    console.error('Re-run scaffold --apply on this repo or install tools/ai-kit/ from ai-context-kit.');
    process.exit(1);
  }
  const r = spawnSync(process.execPath, [script, ...argv.slice(2)], {
    cwd: process.cwd(),
    stdio: 'inherit',
    env: process.env,
  });
  process.exit(r.status ?? 1);
}
