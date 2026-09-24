#!/usr/bin/env node
/**
 * Preview a Bitbucket pull request, then create it only with --apply.
 * Does not merge.
 *
 *   node .cursor/scripts/run-create-pr.mjs
 *   node .cursor/scripts/run-create-pr.mjs --apply --base master
 *
 * --apply needs BITBUCKET_HOST, BITBUCKET_TOKEN, BITBUCKET_PROJECT, and BITBUCKET_REPO.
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

async function main() {
  const opts = parseArgs(process.argv);
  if (opts.help) {
    console.log('run-create-pr.mjs [--apply] [--base master]');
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
  const host = (process.env.BITBUCKET_HOST || '').replace(/\/$/, '');
  const project = process.env.BITBUCKET_PROJECT || '';
  const repo = process.env.BITBUCKET_REPO || '';

  console.log('# Pull request preview');
  console.log('');
  console.log(`Branch: ${branch || '(detached)'}`);
  console.log(`Base: ${base}`);
  console.log(`Title: ${title}`);
  console.log(`On origin: ${onOrigin ? 'yes' : 'no — run /push-code first'}`);
  console.log(`Host: ${host || '(set BITBUCKET_HOST)'}`);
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
  if (!host || !process.env.BITBUCKET_TOKEN || !project || !repo) {
    console.error('BITBUCKET_HOST, BITBUCKET_TOKEN, BITBUCKET_PROJECT, and BITBUCKET_REPO are required. No pull request was created.');
    if (host && project && repo) {
      console.error(`${host}/projects/${project}/repos/${repo}/pull-requests?create&sourceBranch=refs/heads/${branch}`);
    }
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
