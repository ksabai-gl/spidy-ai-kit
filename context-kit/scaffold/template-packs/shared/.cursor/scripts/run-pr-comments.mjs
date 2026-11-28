#!/usr/bin/env node
/**
 * Review comments on this branch's open pull request. No model. Reads only — never replies or resolves.
 *
 *   node .cursor/scripts/run-pr-comments.mjs              PR found from the current branch
 *   node .cursor/scripts/run-pr-comments.mjs --pr 42      a given PR number / id
 *
 * GitHub (origin on GitHub, needs GITHUB_TOKEN): inline review comments, review bodies, PR conversation.
 * Bitbucket Server/DC (needs BITBUCKET_TOKEN): comments and tasks from the PR activity.
 * Writes docs/reports/<TICKET>-review-comments.md — the input for `/ticket <TICKET> review`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { detectHost, githubApiBase, githubToken, gitOut, parseGitHubRemote, resolveBitbucketCoords } from './git-host.mjs';
import { maskSecrets } from './run-qa-triage.mjs';

const clean = (t) => maskSecrets(String(t || '').replace(/\r\n/g, '\n').trim()).slice(0, 1500);

async function getJson(url, headers) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url.replace(/\?.*$/, '')}`);
  return res.json();
}

/** GitHub → normalized comments. */
export function fromGitHub({ inline = [], reviews = [], conversation = [] }) {
  const out = [];
  const byId = new Map();
  for (const c of inline) {
    const item = { id: c.id, kind: 'inline', author: c.user?.login || '?', file: c.path, line: c.line ?? c.original_line ?? null, body: clean(c.body), state: c.position == null && c.line == null ? 'outdated' : 'open', replies: [] };
    byId.set(c.id, item);
    if (c.in_reply_to_id && byId.has(c.in_reply_to_id)) byId.get(c.in_reply_to_id).replies.push(`${item.author}: ${item.body}`);
    else out.push(item);
  }
  for (const r of reviews) if (r.body && r.body.trim()) out.push({ id: r.id, kind: `review (${String(r.state || '').toLowerCase().replace('_', ' ')})`, author: r.user?.login || '?', file: null, line: null, body: clean(r.body), state: 'open', replies: [] });
  for (const c of conversation) out.push({ id: c.id, kind: 'conversation', author: c.user?.login || '?', file: null, line: null, body: clean(c.body), state: 'open', replies: [] });
  return out;
}

/** Bitbucket Server activities → normalized comments. */
export function fromBitbucket(activities = []) {
  return activities
    .filter((a) => a.action === 'COMMENTED' && a.comment)
    .map((a) => {
      const c = a.comment;
      const anchor = a.commentAnchor || c.anchor || {};
      const resolved = c.state === 'RESOLVED' || c.threadResolved === true;
      return {
        id: c.id,
        kind: c.severity === 'BLOCKER' ? 'task' : anchor.path ? 'inline' : 'conversation',
        author: c.author?.displayName || c.author?.name || '?',
        file: anchor.path || null,
        line: anchor.line || null,
        body: clean(c.text),
        state: resolved ? 'resolved' : anchor.orphaned ? 'outdated' : 'open',
        replies: (c.comments || []).map((r) => `${r.author?.displayName || '?'}: ${clean(r.text)}`),
      };
    });
}

export function formatComments(pr, comments) {
  const open = comments.filter((c) => c.state === 'open');
  const lines = [`# Review comments — ${pr.title || `PR ${pr.id}`}`, '', `${pr.url || ''}`.trim(), '', `${comments.length} comment(s) · open ${open.length} · resolved ${comments.filter((c) => c.state === 'resolved').length} · outdated ${comments.filter((c) => c.state === 'outdated').length}`, ''];
  if (!open.length) return [...lines, 'Nothing open to address.'].join('\n');
  lines.push('## To address', '');
  open.forEach((c, i) => {
    lines.push(`### ${i + 1}. ${c.file ? `\`${c.file}${c.line ? `:${c.line}` : ''}\`` : c.kind} — ${c.author}${c.kind === 'task' ? ' (task)' : ''}`, '', c.body.split('\n').map((l) => `> ${l}`).join('\n'));
    if (c.replies.length) lines.push('', ...c.replies.map((r) => `- reply: ${r.split('\n')[0]}`));
    lines.push('');
  });
  return lines.join('\n');
}

async function main() {
  const args = process.argv.slice(2);
  const prArg = args.includes('--pr') ? args[args.indexOf('--pr') + 1] : null;
  const branch = gitOut(['branch', '--show-current']);
  const ticket = (branch.match(/[A-Z][A-Z0-9]+-\d+/) || [])[0] || branch.replace(/[^\w.-]+/g, '-') || 'pr';
  const remote = gitOut(['remote', 'get-url', 'origin']);
  let pr;
  let comments;
  try {
    if (detectHost(remote) === 'github') {
      const { host, owner, repo } = parseGitHubRemote(remote);
      if (!githubToken()) { console.log('GITHUB_TOKEN is not set — run `/setup integrations yes`.'); return 1; }
      const api = `${githubApiBase(host)}/repos/${owner}/${repo}`;
      const headers = { Authorization: `Bearer ${githubToken()}`, Accept: 'application/vnd.github+json', 'User-Agent': 'ai-kit-pr-comments' };
      const number = prArg || (await getJson(`${api}/pulls?head=${encodeURIComponent(`${owner}:${branch}`)}&state=open`, headers))[0]?.number;
      if (!number) { console.log(`No open pull request for ${branch}. Open one with \`/ship yes\`.`); return 1; }
      const info = await getJson(`${api}/pulls/${number}`, headers);
      pr = { id: number, title: info.title, url: info.html_url };
      comments = fromGitHub({
        inline: await getJson(`${api}/pulls/${number}/comments?per_page=100`, headers),
        reviews: await getJson(`${api}/pulls/${number}/reviews?per_page=100`, headers),
        conversation: await getJson(`${api}/issues/${number}/comments?per_page=100`, headers),
      });
    } else {
      const { host, project, repo } = resolveBitbucketCoords();
      if (!process.env.BITBUCKET_TOKEN) { console.log('BITBUCKET_TOKEN is not set — run `/setup integrations yes`.'); return 1; }
      if (!host || !project || !repo) { console.log('Could not resolve the Bitbucket host / project / repo from origin.'); return 1; }
      const api = `${host}/rest/api/1.0/projects/${encodeURIComponent(project)}/repos/${encodeURIComponent(repo)}/pull-requests`;
      const headers = { Authorization: `Bearer ${process.env.BITBUCKET_TOKEN}`, Accept: 'application/json' };
      const id = prArg || (await getJson(`${api}?at=${encodeURIComponent(`refs/heads/${branch}`)}&state=OPEN&direction=OUTGOING`, headers)).values?.[0]?.id;
      if (!id) { console.log(`No open pull request for ${branch}. Open one with \`/ship yes\`.`); return 1; }
      const info = await getJson(`${api}/${id}`, headers);
      pr = { id, title: info.title, url: info.links?.self?.[0]?.href };
      comments = fromBitbucket((await getJson(`${api}/${id}/activities?limit=200`, headers)).values || []);
    }
  } catch (e) {
    console.log(e.name === 'TimeoutError' ? 'No answer in 20 s. Check VPN and the host.' : `Could not read the pull request: ${e.message}`);
    return 1;
  }
  const text = formatComments(pr, comments);
  const rel = `docs/reports/${ticket}-review-comments.md`;
  fs.mkdirSync(path.join(process.cwd(), 'docs', 'reports'), { recursive: true });
  fs.writeFileSync(path.join(process.cwd(), rel), `${text}\n`);
  const open = comments.filter((c) => c.state === 'open');
  console.log(text.split('\n## To address')[0].trim());
  if (open.length) {
    console.log('\n| # | Where | From | Comment |\n|---|---|---|---|');
    open.slice(0, 15).forEach((c, i) => console.log(`| ${i + 1} | ${c.file ? `${c.file}${c.line ? `:${c.line}` : ''}` : c.kind} | ${c.author} | ${c.body.split('\n')[0].replace(/\|/g, '/').slice(0, 90)} |`));
  }
  console.log(`\nSaved: ${rel}\n\nWhat next?\n1. \`/ticket ${ticket} review\` — preview fixes for the open comments\n2. \`stop\``);
  return 0;
}

const entry = process.argv[1] ? path.resolve(process.argv[1]) : '';
if (entry === fileURLToPath(import.meta.url)) main().then((c) => process.exit(c));
