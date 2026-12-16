#!/usr/bin/env node
/**
 * Preview a pull request, then create it only with --apply.
 * GitHub only.
 * Does not merge.
 *
 *   node <ai-kit>/scripts/run-create-pr.mjs
 *   node <ai-kit>/scripts/run-create-pr.mjs --apply --base master
 *
 * GitHub needs GITHUB_TOKEN (or GITHUB_PERSONAL_ACCESS_TOKEN).
 * Owner / repo come from `git remote get-url origin`.
 */
import { git, githubApiBase, githubToken, gitOut, parseGitHubRemote } from './git-host.mjs';
import { buildPrBody } from './pr-body.mjs';
import { defaultBase } from './run-meta.mjs';

function parseArgs(argv) {
  const opts = { apply: false, base: null, help: false };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--apply') opts.apply = true;
    else if (argv[i] === '--base') opts.base = argv[++i] || null;
    else if (argv[i] === '--help' || argv[i] === '-h') opts.help = true;
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv);
  if (opts.help) {
    console.log('run-create-pr.mjs [--apply] [--base master]');
    console.log('GitHub origin needs GITHUB_TOKEN.');
    process.exit(0);
  }
  if (git(['rev-parse', '--is-inside-work-tree']).status !== 0) {
    console.error('Not a git repository.');
    process.exit(1);
  }

  await runGitHub(opts, gitOut(['remote', 'get-url', 'origin']));
}

async function runGitHub(opts, remote) {
  const branch = gitOut(['branch', '--show-current']);
  const base = opts.base || defaultBase();
  const title = gitOut(['log', '-1', '--format=%s']) || branch;
  const onOrigin = git(['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}']).status === 0;
  const { host, owner, repo } = parseGitHubRemote(remote);

  console.log('# Pull request preview');
  console.log('');
  console.log(`Branch: ${branch || '(detached)'}`);
  console.log(`Base: ${base}`);
  console.log(`Title: ${title}`);
  console.log(`On origin: ${onOrigin ? 'yes' : 'no — reply /ship yes first'}`);
  console.log(`Host: GitHub (${host || 'https://github.com'})`);
  console.log(`Repo: ${owner && repo ? `${owner}/${repo}` : '(set a GitHub origin remote)'}`);
  console.log('Does not merge.');
  const body = buildPrBody({ base, branch });
  console.log('');
  console.log('Description:');
  console.log('');
  console.log(body);

  if (!branch || branch === base || branch === 'master' || branch === 'main') {
    console.error(`Refusing to open a PR from ${branch || 'a detached HEAD'}.`);
    process.exit(1);
  }
  if (!opts.apply) {
    console.log('');
    console.log('Preview only. Re-run with --apply to create the pull request.');
    process.exit(0);
  }
  if (!onOrigin) {
    console.error('Branch is not on origin. Push first.');
    process.exit(1);
  }
  if (!githubToken()) {
    console.error('GITHUB_TOKEN is required. No pull request was created.');
    process.exit(1);
  }
  if (!owner || !repo) {
    console.error('Could not resolve GitHub owner/repo from the origin remote.');
    process.exit(1);
  }
  await createGitHubPullRequest({ host, owner, repo, branch, base, title, body });
}

/** An open PR for this branch already exists → report it (new commits are already on it); never create a second. */
export async function findOpenGitHubPr({ api, owner, branch, headers }) {
  const res = await fetch(`${api}/pulls?head=${encodeURIComponent(`${owner}:${branch}`)}&state=open`, {
    headers,
    signal: AbortSignal.timeout(20000)
  });
  if (!res.ok) return null;
  const list = await res.json();
  return Array.isArray(list) && list[0] ? list[0].html_url || `#${list[0].number}` : null;
}

function reportExisting(url) {
  console.log(`Pull request already open: ${url}`);
  console.log('The pushed commits are already on it. Its title and description were not changed.');
  process.exit(0);
}

async function createGitHubPullRequest({ host, owner, repo, branch, base, title, body: description }) {
  const url = `${githubApiBase(host)}/repos/${owner}/${repo}/pulls`;
  const existing = await findOpenGitHubPr({
    api: `${githubApiBase(host)}/repos/${owner}/${repo}`,
    owner,
    branch,
    headers: {
      Authorization: `Bearer ${githubToken()}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'ai-kit-run-create-pr'
    }
  });
  if (existing) reportExisting(existing);
  const response = await fetch(url, {
    method: 'POST',
    signal: AbortSignal.timeout(30000),
    headers: {
      Authorization: `Bearer ${githubToken()}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'ai-kit-run-create-pr'
    },
    body: JSON.stringify({
      title,
      head: branch,
      base,
      body: description || 'Opened by run-create-pr.mjs. Does not merge.'
    })
  });
  const text = await response.text();
  if (!response.ok) {
    console.error(text || `GitHub responded ${response.status}`);
    process.exit(1);
  }
  try {
    const body = JSON.parse(text);
    console.log(body.html_url || text);
  } catch {
    console.log(text);
  }
  process.exit(0);
}

const entry = process.argv[1] ? process.argv[1].replace(/\\/g, '/') : '';
if (entry.endsWith('run-create-pr.mjs')) {
  main().catch((error) => {
    console.error(error?.message || error);
    process.exit(1);
  });
}
