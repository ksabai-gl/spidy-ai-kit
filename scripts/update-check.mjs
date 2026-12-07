#!/usr/bin/env node
/**
 * One-line update notice. Compares the installed kit version (~/.ai-kit/.install-manifest.json) with the kit
 * folder it was installed from. Read-only, no network. Prints nothing when the install is current or unknown.
 *
 *   node scripts/update-check.mjs          prints the notice line, if any
 *
 * Other scripts import updateNotice() and print its result before their own output.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

/** Returns a one-line notice, or '' when nothing needs doing. */
export function updateNotice(env = process.env) {
  const home = env.AI_KIT_HOME || path.join(env.AI_KIT_USER_HOME || os.homedir(), '.ai-kit');
  const manifest = readJson(path.join(home, '.install-manifest.json'));
  if (!manifest?.version) return '';
  const source = manifest.source || manifest.kit;
  const latest = source ? readJson(path.join(String(source), 'package.json'))?.version : null;
  if (!latest || latest === manifest.version) return '';
  return `Kit update available: installed ${manifest.version}, kit source is ${latest}. Run: git pull, then node install.mjs --update`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const line = updateNotice();
  if (line) console.log(line);
}
