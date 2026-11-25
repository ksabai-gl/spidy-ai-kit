#!/usr/bin/env node
/**
 * Preview a pull request, then create it only with --apply.
 * GitHub when origin is GitHub. Bitbucket when origin is Bitbucket.
 * Does not merge.
 *
 *   node .cursor/scripts/run-create-pr.mjs
 *   node .cursor/scripts/run-create-pr.mjs --apply --base master
 *
 * GitHub needs GITHUB_TOKEN (or GITHUB_PERSONAL_ACCESS_TOKEN).
 * Bitbucket needs BITBUCKET_TOKEN. Host / project / repo come from env when set,
 * otherwise from `git remote get-url origin`.
 */
import { spawnSync } from 'node:child_process';

function parseArgs(argv) {
  const opts = { apply: false, base: null, help: false };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--apply') opts.apply = true;
    else if (argv[i] === '--base') opts.base = argv[++i] || null;
    else if (argv[i] === '--help' || argv[i] === '-h') opts.help = true;
  }
  return opts;
}

function git(args) {
  return spawnSync('git', ['-c', 'credential.helper=', '-c', 'core.askPass=', ...args], {
    cwd: process.cwd(),
    encoding: 'utf8',
    timeout: 20_000,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'Never' },
  });
}

function gitOut(args) {
  const result = git(args);
  return result.status === 0 ? (result.stdout || '').trim() : '';
}

function parseGitHubRemote(remote) {
  if (!remote) return { host: '', owner: '', repo: '' };
  const ssh = remote.match(/git@([^:]+):([^/]+)\/(.+?)(?:\.git)?$/);
  if (ssh) return { host: `https://${ssh[1]}`, owner: ssh[2], repo: ssh[3] };
  const https = remote.match(/https?:\/\/([^/]+)\/([^/]+)\/(.+?)(?:\.git)?$/);
  if (https) return { host: `https://${https[1]}`, owner: https[2], repo: https[3] };
  return { host: '', owner: '', repo: '' };
}

/** Parse Bitbucket Server/DC remote → { host, project, repo }. */
function parseBitbucketRemote(remote) {
  if (!remote) return { host: '', project: '', repo: '' };
  const ssh = remote.match(/ssh:\/\/git@([^/:]+)(?::\d+)?\/(?:scm\/)?([^/]+)\/([^/.]+)/);
  if (ssh) return { host: `https://${ssh[1]}`, project: ssh[2].toUpperCase(), repo: ssh[3] };
  const https = remote.match(/https?:\/\/([^/]+)\/(?:scm\/)?([^/]+)\/([^/.]+)/);
  if (https) return { host: `https://${https[1]}`, project: https[2].toUpperCase(), repo: https[3] };
  return { host: '', project: '', repo: '' };
}

function detectHost(remote) {
  const url = remote || '';
  if (/github\.com/i.test(url)) return 'github';
  if (/bitbucket/i.test(url) || /\/scm\//i.test(url)) return 'bitbucket';
  if (!url) return process.env.BITBUCKET_HOST ? 'bitbucket' : 'unknown';
  if (/^git@[^:]+:[^/]+\/[^/]+/.test(url)) return 'github';
  if (/^https?:\/\/[^/]+\/[^/]+\/[^/]+/.test(url) && !process.env.BITBUCKET_HOST) return 'github';
  return 'bitbucket';
}

function githubToken() {
  return process.env.GITHUB_TOKEN || process.env.GITHUB_PERSONAL_ACCESS_TOKEN || '';
}

function githubApiBase(host) {
  if (process.env.GITHUB_API_URL) return process.env.GITHUB_API_URL.replace(/\/$/, '');
  if (/github\.com$/i.test(String(host || '').replace(/^https?:\/\//, ''))) return 'https://api.github.com';
  return `${host}/api/v3`;
}

function resolveBitbucketCoords() {
  const fromRemote = parseBitbucketRemote(gitOut(['remote', 'get-url', 'origin']));
  const host = (process.env.BITBUCKET_HOST || fromRemote.host || '').replace(/\/$/, '');
  const project = process.env.BITBUCKET_PROJECT || fromRemote.project || '';
  const repo = process.env.BITBUCKET_REPO || fromRemote.repo || '';
  return { host, project, repo };
}

async function main() {
  const opts = parseArgs(process.argv);
  if (opts.help) {
    console.log('run-create-pr.mjs [--apply] [--base master]');
    console.log('GitHub origin needs GITHUB_TOKEN. Bitbucket origin needs BITBUCKET_TOKEN.');
    process.exit(0);
  }
  if (git(['rev-parse', '--is-inside-work-tree']).status !== 0) {
    console.error('Not a git repository.');
    process.exit(1);
  }

  const remote = gitOut(['remote', 'get-url', 'origin']);
  const kind = detectHost(remote);
  if (kind === 'github') await runGitHub(opts, remote);
  else await runBitbucket(opts);
}

async function runGitHub(opts, remote) {
  const branch = gitOut(['branch', '--show-current']);
  const base = opts.base || 'master';
  const title = gitOut(['log', '-1', '--format=%s']) || branch;
  const onOrigin = git(['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}']).status === 0;
  const { host, owner, repo } = parseGitHubRemote(remote);

  console.log('# Pull request preview');
  console.log('');
  console.log(`Branch: ${branch || '(detached)'}`);
  console.log(`Base: ${base}`);
  console.log(`Title: ${title}`);
  console.log(`On origin: ${onOrigin ? 'yes' : 'no — reply /commit push first'}`);
  console.log(`Host: GitHub (${host || 'https://github.com'})`);
  console.log(`Repo: ${owner && repo ? `${owner}/${repo}` : '(set a GitHub origin remote)'}`);
  console.log('Does not merge.');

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
  await createGitHubPullRequest({ host, owner, repo, branch, base, title });
}

async function runBitbucket(opts) {
  const branch = gitOut(['branch', '--show-current']);
  const base = opts.base || (branch.startsWith('hotfix/') ? 'master' : 'master');
  const title = gitOut(['log', '-1', '--format=%s']) || branch;
  const onOrigin = git(['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}']).status === 0;
  const { host, project, repo } = resolveBitbucketCoords();

  console.log('# Pull request preview');
  console.log('');
  console.log(`Branch: ${branch || '(detached)'}`);
  console.log(`Base: ${base}`);
  console.log(`Title: ${title}`);
  console.log(`On origin: ${onOrigin ? 'yes' : 'no — reply /commit push first'}`);
  console.log(`Host: ${host || '(set BITBUCKET_HOST or use a Bitbucket origin remote)'}`);
  console.log(`Project / repo: ${project || '?'} / ${repo || '?'} (env or git remote)`);
  console.log('Does not merge.');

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
  if (!process.env.BITBUCKET_TOKEN) {
    console.error('BITBUCKET_TOKEN is required. No pull request was created.');
    process.exit(1);
  }
  if (!host || !project || !repo) {
    console.error(
      'Could not resolve Bitbucket host/project/repo. Set BITBUCKET_HOST / BITBUCKET_PROJECT / BITBUCKET_REPO, or clone from a Bitbucket origin remote.',
    );
    process.exit(1);
  }

  await createBitbucketPullRequest({ host, project, repo, branch, base, title });
}

async function createGitHubPullRequest({ host, owner, repo, branch, base, title }) {
  const url = `${githubApiBase(host)}/repos/${owner}/${repo}/pulls`;
  const response = await fetch(url, {
    method: 'POST',
    signal: AbortSignal.timeout(30000),
    headers: {
      Authorization: `Bearer ${githubToken()}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'ai-kit-run-create-pr',
    },
    body: JSON.stringify({
      title,
      head: branch,
      base,
      body: 'Opened by run-create-pr.mjs. Does not merge.',
    }),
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

async function createBitbucketPullRequest({ host, project, repo, branch, base, title }) {
  const url = `${host}/rest/api/1.0/projects/${project}/repos/${repo}/pull-requests`;
  const response = await fetch(url, {
    method: 'POST',
    signal: AbortSignal.timeout(30000),
    headers: {
      Authorization: `Bearer ${process.env.BITBUCKET_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title,
      description: 'Opened by run-create-pr.mjs. Does not merge.',
      fromRef: { id: `refs/heads/${branch}`, repository: { slug: repo, project: { key: project } } },
      toRef: { id: `refs/heads/${base}`, repository: { slug: repo, project: { key: project } } },
    }),
  });
  const text = await response.text();
  if (!response.ok) {
    console.error(text || `Bitbucket responded ${response.status}`);
    process.exit(1);
  }
  try {
    const body = JSON.parse(text);
    const href = body?.links?.self?.[0]?.href;
    console.log(href || text);
  } catch {
    console.log(text);
  }
  process.exit(0);
}

main().catch((error) => {
  console.error(error?.message || error);
  process.exit(1);
});
