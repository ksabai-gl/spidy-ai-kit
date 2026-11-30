/**
 * Git host helpers shared by /commit pr, /ship and the PR review-comment script.
 * GitHub when origin is GitHub, Bitbucket Server/DC otherwise. Tokens come from env only.
 */
import { spawnSync } from 'node:child_process';
import { githubApiBase as normalizeGitHubApiBase } from '../../tools/ai-kit/integration-lib.mjs';

export function git(args) {
  return spawnSync('git', ['-c', 'credential.helper=', '-c', 'core.askPass=', ...args], {
    cwd: process.cwd(),
    encoding: 'utf8',
    timeout: 20_000,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'Never' },
  });
}

export function gitOut(args) {
  const result = git(args);
  return result.status === 0 ? (result.stdout || '').trim() : '';
}

export function parseGitHubRemote(remote) {
  if (!remote) return { host: '', owner: '', repo: '' };
  const ssh = remote.match(/git@([^:]+):([^/]+)\/(.+?)(?:\.git)?$/);
  if (ssh) return { host: `https://${ssh[1]}`, owner: ssh[2], repo: ssh[3] };
  const https = remote.match(/https?:\/\/([^/]+)\/([^/]+)\/(.+?)(?:\.git)?$/);
  if (https) return { host: `https://${https[1]}`, owner: https[2], repo: https[3] };
  return { host: '', owner: '', repo: '' };
}

/** Parse Bitbucket Server/DC remote → { host, project, repo }. */
export function parseBitbucketRemote(remote) {
  if (!remote) return { host: '', project: '', repo: '' };
  const ssh = remote.match(/ssh:\/\/git@([^/:]+)(?::\d+)?\/(?:scm\/)?([^/]+)\/([^/.]+)/);
  if (ssh) return { host: `https://${ssh[1]}`, project: ssh[2].toUpperCase(), repo: ssh[3] };
  const https = remote.match(/https?:\/\/([^/]+)\/(?:scm\/)?([^/]+)\/([^/.]+)/);
  if (https) return { host: `https://${https[1]}`, project: https[2].toUpperCase(), repo: https[3] };
  return { host: '', project: '', repo: '' };
}

export function detectHost(remote) {
  const url = remote || '';
  if (/github\.com/i.test(url)) return 'github';
  if (/bitbucket/i.test(url) || /\/scm\//i.test(url)) return 'bitbucket';
  if (!url) return process.env.BITBUCKET_HOST ? 'bitbucket' : 'unknown';
  if (/^git@[^:]+:[^/]+\/[^/]+/.test(url)) return 'github';
  if (/^https?:\/\/[^/]+\/[^/]+\/[^/]+/.test(url) && !process.env.BITBUCKET_HOST) return 'github';
  return 'bitbucket';
}

export function githubToken() {
  return process.env.GITHUB_TOKEN || process.env.GITHUB_PERSONAL_ACCESS_TOKEN || '';
}

/** REST API base. A saved or given website URL (https://github.com, an Enterprise host) is normalized. */
export function githubApiBase(host) {
  return normalizeGitHubApiBase(process.env.GITHUB_API_URL || host);
}

export function resolveBitbucketCoords() {
  const fromRemote = parseBitbucketRemote(gitOut(['remote', 'get-url', 'origin']));
  const host = (process.env.BITBUCKET_HOST || fromRemote.host || '').replace(/\/$/, '');
  const project = process.env.BITBUCKET_PROJECT || fromRemote.project || '';
  const repo = process.env.BITBUCKET_REPO || fromRemote.repo || '';
  return { host, project, repo };
}
