#!/usr/bin/env node
/**
 * REST fetch for a Bitbucket pull request when BITBUCKET_TRANSPORT is rest or both.
 * Usage: node fetch-bitbucket-pr.mjs <prId> [--project KEY --repo slug]
 * Project/repo default from BITBUCKET_* env or git origin.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { ENV_FILE, loadEnvFile } from './integration-lib.mjs';

function applyEnv(map) {
  for (const [k, v] of Object.entries(map)) {
    if (v && process.env[k] === undefined) process.env[k] = v;
  }
}

function gitOut(args) {
  const r = spawnSync('git', args, { encoding: 'utf8' });
  return r.status === 0 ? (r.stdout || '').trim() : '';
}

function parseBitbucketRemote(remote) {
  if (!remote) return { host: '', project: '', repo: '' };
  const ssh = remote.match(/ssh:\/\/git@([^/:]+)(?::\d+)?\/(?:scm\/)?([^/]+)\/([^/.]+)/);
  if (ssh) return { host: `https://${ssh[1]}`, project: ssh[2].toUpperCase(), repo: ssh[3] };
  const https = remote.match(/https?:\/\/([^/]+)\/(?:scm\/)?([^/]+)\/([^/.]+)/);
  if (https) return { host: `https://${https[1]}`, project: https[2].toUpperCase(), repo: https[3] };
  return { host: '', project: '', repo: '' };
}

function parseArgs(argv) {
  const opts = { prId: null, project: null, repo: null, help: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--project') opts.project = argv[++i];
    else if (a === '--repo') opts.repo = argv[++i];
    else if (!a.startsWith('-')) opts.prId = a;
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv);
  if (opts.help || !opts.prId) {
    console.log('Usage: node fetch-bitbucket-pr.mjs <prId> [--project KEY --repo slug]');
    process.exit(opts.help ? 0 : 1);
  }
  if (fs.existsSync(ENV_FILE)) applyEnv(loadEnvFile());
  const fromRemote = parseBitbucketRemote(gitOut(['remote', 'get-url', 'origin']));
  const host = (process.env.BITBUCKET_HOST || fromRemote.host || '').replace(/\/$/, '');
  const project = opts.project || process.env.BITBUCKET_PROJECT || fromRemote.project;
  const repo = opts.repo || process.env.BITBUCKET_REPO || fromRemote.repo;
  const token = process.env.BITBUCKET_TOKEN;
  if (!host || !token || !project || !repo) {
    console.error('Need BITBUCKET_HOST, BITBUCKET_TOKEN, project, repo.');
    process.exit(1);
  }
  const base = `${host}/rest/api/1.0/projects/${encodeURIComponent(project)}/repos/${encodeURIComponent(repo)}/pull-requests/${encodeURIComponent(opts.prId)}`;
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
  };
  const prRes = await fetch(base, { headers, signal: AbortSignal.timeout(20000) });
  if (!prRes.ok) {
    console.error(`Bitbucket PR HTTP ${prRes.status}`);
    process.exit(1);
  }
  const pr = await prRes.json();
  const actRes = await fetch(`${base}/activities?limit=50`, { headers, signal: AbortSignal.timeout(20000) });
  const activities = actRes.ok ? (await actRes.json()).values || [] : [];
  const comments = activities
    .filter((a) => a.action === 'COMMENTED' && a.comment)
    .map((a) => ({
      author: a.comment.author?.displayName || '',
      created: a.comment.createdDate,
      text: String(a.comment.text || '').slice(0, 1500),
    }));
  console.log(
    JSON.stringify(
      {
        id: pr.id,
        title: pr.title,
        state: pr.state,
        link: pr.links?.self?.[0]?.href,
        commentCount: comments.length,
        comments: comments.slice(-20),
      },
      null,
      2,
    ),
  );
}

main().catch((e) => {
  console.error(e.name === 'TimeoutError' ? 'No answer in 20 s. Check VPN and the host in ~/.ai-kit/integrations.env.' : e.message);
  process.exit(1);
});
