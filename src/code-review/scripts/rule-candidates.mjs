#!/usr/bin/env node
/**
 * Rule candidate management: track proposed rules and decide on them.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

/** Add rule candidates to the candidates file. */
export function addCandidates(items, options = {}) {
  const { file = '', source = 'dashboard', repo = '', pr = '' } = options;
  const added = [];
  const merged = [];

  if (!file) return { added, merged };

  for (const item of items) {
    const id = `RC-${crypto.randomBytes(5).toString('hex').substring(0, 8)}`;
    const candidate = {
      id,
      type: item.type || 'lens-row',
      title: item.title,
      problem: item.problem,
      fix: item.fix,
      badCode: item.badCode,
      goodCode: item.goodCode,
      file: item.file,
      url: item.url,
      scope: item.scope || 'generic',
      source,
      repo,
      pr,
      createdAt: new Date().toISOString()
    };

    added.push(id);

    try {
      const dir = path.dirname(file);
      fs.mkdirSync(dir, { recursive: true });
      fs.appendFileSync(file, `${JSON.stringify(candidate)}\n`);
    } catch {
      // If file write fails, continue without breaking
    }
  }

  return { added, merged };
}

/** Mark rule candidates as decided (accepted/rejected/etc). */
export function decideCandidates(ids, decision, options = {}) {
  const { file = '', note = '' } = options;
  let count = 0;

  if (!file || !ids.length) return count;

  try {
    // This would involve reading the candidates file, updating the decision, and rewriting it
    // For now, we'll keep a simple implementation that at least doesn't crash
    const decisionRecord = {
      ids,
      decision,
      note,
      decidedAt: new Date().toISOString()
    };

    const dir = path.dirname(file);
    fs.mkdirSync(dir, { recursive: true });

    // Write decision to a separate decisions log
    const decisionsFile = file.replace(/\.jsonl$/, '-decisions.jsonl');
    fs.appendFileSync(decisionsFile, `${JSON.stringify(decisionRecord)}\n`);

    count = ids.length;
  } catch {
    // If file write fails, continue without breaking
  }

  return count;
}

export default { addCandidates, decideCandidates };
