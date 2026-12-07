#!/usr/bin/env node
/**
 * REST fetch for /qa <KEY> (the ticket behind the tests) when JIRA_TRANSPORT is rest or both (preferred).
 * Usage: node fetch-jira-issue.mjs ATS-123 [--comments]
 * Loads ~/.ai-kit/integrations.env (no secrets printed).
 */
import fs from 'node:fs';
import {
  ENV_FILE,
  extractJiraIssueKey,
  isAtlassianCloud,
  jiraAuthHeaders,
  loadEnvFile,
  truncate,
} from './integration-lib.mjs';

function applyEnv(map) {
  for (const [k, v] of Object.entries(map)) {
    if (v && process.env[k] === undefined) process.env[k] = v;
  }
}

function parseArgs(argv) {
  const opts = { comments: false, help: false, key: null };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--comments') opts.comments = true;
    else if (!a.startsWith('-')) opts.key = a;
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv);
  if (opts.help || !opts.key) {
    console.log('Usage: node fetch-jira-issue.mjs ISSUE-KEY [--comments]');
    process.exit(opts.help ? 0 : 1);
  }
  const issueKey = extractJiraIssueKey(opts.key);
  if (!issueKey) {
    console.error('Could not parse Jira issue key.');
    process.exit(1);
  }
  if (fs.existsSync(ENV_FILE)) applyEnv(loadEnvFile());
  const { host, headers, ok } = jiraAuthHeaders(process.env);
  if (!ok) {
    console.error('Missing JIRA_HOST / JIRA_TOKEN. Run setup-integrations.mjs --api and load env.');
    process.exit(1);
  }
  const cloud = isAtlassianCloud(host);
  const fields = cloud
    ? 'summary,issuetype,description,comment'
    : 'summary,issuetype,description,comment';
  const issuePath = cloud
    ? `/rest/api/3/issue/${encodeURIComponent(issueKey)}?fields=${fields}`
    : `/rest/api/2/issue/${encodeURIComponent(issueKey)}?fields=${fields}`;
  const res = await fetch(`${host}${issuePath}`, { headers, signal: AbortSignal.timeout(20000) });
  if (!res.ok) {
    console.error(`Jira HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
    process.exit(1);
  }
  const data = await res.json();
  const f = data.fields || {};
  const desc =
    typeof f.description === 'string'
      ? f.description
      : f.description?.content
        ? JSON.stringify(f.description)
        : '';
  const comments = f.comment?.comments || [];
  const out = {
    key: data.key || issueKey,
    type: f.issuetype?.name || '',
    summary: f.summary || '',
    description: truncate(desc, 6000),
    commentCount: comments.length,
  };
  if (opts.comments && comments.length) {
    out.comments = comments.slice(-8).map((c) => ({
      author: c.author?.displayName || c.author?.name || '',
      created: c.created || '',
      body: truncate(
        typeof c.body === 'string' ? c.body : JSON.stringify(c.body || ''),
        800,
      ),
    }));
  }
  console.log(JSON.stringify(out, null, 2));
}

main().catch((e) => {
  console.error(e.name === 'TimeoutError' ? 'No answer in 20 s. Check VPN and the host in ~/.ai-kit/integrations.env.' : e.message);
  process.exit(1);
});
