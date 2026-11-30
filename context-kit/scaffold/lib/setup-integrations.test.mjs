import assert from 'node:assert/strict';
import test from 'node:test';
import {
  githubApiBase,
  normalizeTransports,
  parseTransport,
  atlassianMcpSkipReason,
  recoverJiraEmailFromMisstored,
  sanitizeJiraEmail,
  shouldWriteAtlassianMcp,
  shouldWriteGithubMcp,
  usesRest,
  usesMcp,
} from '../template-packs/shared/tools/ai-kit/integration-lib.mjs';

test('parseTransport accepts rest mcp both', () => {
  assert.equal(parseTransport('REST'), 'rest');
  assert.equal(parseTransport('bad', 'both'), 'both');
});

test('usesRest / usesMcp', () => {
  assert.equal(usesRest('both'), true);
  assert.equal(usesMcp('rest'), false);
});

test('normalizeTransports forces Server Jira to rest', () => {
  const cfg = { jiraHost: 'https://jira.example.com', jiraToken: 'x', jiraEmail: 'a@b.com' };
  const t = normalizeTransports(cfg, {
    jira: 'mcp',
    confluence: 'mcp',
    bitbucket: 'rest',
    github: 'both',
  });
  assert.equal(t.jira, 'rest');
  assert.equal(t.confluence, 'rest');
});

test('shouldWriteAtlassianMcp when Cloud and jira both', () => {
  const cfg = {
    jiraHost: 'https://foo.atlassian.net',
    jiraEmail: 'u@x.com',
    jiraToken: 'tok',
  };
  assert.equal(
    shouldWriteAtlassianMcp(cfg, { jira: 'both', confluence: 'rest', bitbucket: 'rest', github: 'rest' }),
    true,
  );
  assert.equal(
    shouldWriteAtlassianMcp(cfg, { jira: 'rest', confluence: 'rest', bitbucket: 'rest', github: 'rest' }),
    false,
  );
});

test('recoverJiraEmailFromMisstored splits base64 email:token', () => {
  const basic = Buffer.from('you@company.com:ATATTsecret', 'utf8').toString('base64');
  const r = recoverJiraEmailFromMisstored(basic);
  assert.equal(r.recovered, true);
  assert.equal(r.email, 'you@company.com');
  assert.equal(r.token, 'ATATTsecret');
});

test('shouldWriteGithubMcp', () => {
  const cfg = { githubToken: 'g' };
  assert.equal(shouldWriteGithubMcp(cfg, { github: 'mcp' }), true);
  assert.equal(shouldWriteGithubMcp(cfg, { github: 'rest' }), false);
});

test('atlassianMcpSkipReason explains Server Jira', () => {
  const reason = atlassianMcpSkipReason(
    { jiraHost: 'https://jira.icims.net', jiraToken: 'x', jiraEmail: 'u@co.com' },
    { jira: 'both', confluence: 'both', bitbucket: 'rest', github: 'rest' },
  );
  assert.match(reason, /Server\/DC/i);
});

test('sanitizeJiraEmail rejects token-like strings', () => {
  assert.equal(sanitizeJiraEmail('you@company.com'), 'you@company.com');
  assert.equal(sanitizeJiraEmail('NzI5MzQ4MzEyOTk3OgJJzQnASAfev1HUBnnBr2l/yZDW'), null);
});

test('GitHub verify uses the REST API host, not the website', () => {
  assert.equal(githubApiBase('https://github.com'), 'https://api.github.com');
  assert.equal(githubApiBase('https://github.com/'), 'https://api.github.com');
  assert.equal(githubApiBase(''), 'https://api.github.com');
  assert.equal(githubApiBase('https://api.github.com'), 'https://api.github.com');
  assert.equal(githubApiBase('https://ghe.example.com'), 'https://ghe.example.com/api/v3');
  assert.equal(githubApiBase('https://ghe.example.com/api/v3'), 'https://ghe.example.com/api/v3');
});
