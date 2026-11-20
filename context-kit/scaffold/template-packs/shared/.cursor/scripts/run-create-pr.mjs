#!/usr/bin/env node
/**
 * Preview a Bitbucket pull request, then create it only with --apply.
 * Does not merge.
 *
 *   node .cursor/scripts/run-create-pr.mjs
 *   node .cursor/scripts/run-create-pr.mjs --apply --base master
 *
 * --apply needs BITBUCKET_TOKEN. Host / project / repo come from env when set,
 * otherwise from `git remote get-url origin` (cloned repo).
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

/** Parse Bitbucket Server/DC remote → { host, project, repo }. */
function parseBitbucketRemote(remote) {
  if (!remote) return { host: '', project: '', repo: '' };
  const ssh = remote.match(/ssh:\/\/git@([^/:]+)(?::\d+)?\/(?:scm\/)?([^/]+)\/([^/.]+)/);
  if (ssh) return { host: `https://${ssh[1]}`, project: ssh[2].toUpperCase(), repo: ssh[3] };
  const https = remote.match(/https?:\/\/([^/]+)\/(?:scm\/)?([^/]+)\/([^/.]+)/);
  if (https) return { host: `https://${https[1]}`, project: https[2].toUpperCase(), repo: https[3] };
  return { host: '', project: '', repo: '' };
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
    console.log('Needs BITBUCKET_TOKEN. Host/project/repo: env or git remote origin.');
    process.exit(0);
  }
  if (git(['rev-parse', '--is-inside-work-tree']).status !== 0) {
    console.error('Not a git repository.');
    process.exit(1);
  }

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

  await createPullRequest({ host, project, repo, branch, base, title });
}

async function createPullRequest({ host, project, repo, branch, base, title }) {
  const url = `${host}/rest/api/1.0/projects/${project}/repos/${repo}/pull-requests`;
  const response = await fetch(url, {
    method: 'POST',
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
