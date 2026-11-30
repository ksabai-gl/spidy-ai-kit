/**
 * Shared helpers for setup-integrations.mjs and REST fetch scripts.
 * Config: ~/.ai-kit/integrations.config.json + ~/.ai-kit/integrations.env
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const AI_KIT_DIR = path.join(os.homedir(), '.ai-kit');
export const ENV_FILE = path.join(AI_KIT_DIR, 'integrations.env');
export const CONFIG_FILE = path.join(AI_KIT_DIR, 'integrations.config.json');

export const TRANSPORT_VALUES = new Set(['rest', 'mcp', 'both']);

export function isAtlassianCloud(host) {
  return /atlassian\.net/i.test(String(host || ''));
}

/**
 * REST API base for a GitHub host. github.com (website URL) → https://api.github.com;
 * GitHub Enterprise Server → <host>/api/v3; an api.* or /api/v3 URL is used as is.
 */
export function githubApiBase(host) {
  const h = String(host || '').trim().replace(/\/+$/, '');
  if (!h) return 'https://api.github.com';
  const bare = h.replace(/^https?:\/\//i, '').toLowerCase();
  if (bare === 'github.com' || bare === 'www.github.com' || bare === 'api.github.com') return 'https://api.github.com';
  if (/\/api\/v3$/i.test(h) || /^https?:\/\/api\./i.test(h)) return h;
  return `${/^https?:\/\//i.test(h) ? h : `https://${h}`}/api/v3`;
}

export function isBitbucketCloudHost(host) {
  return /bitbucket\.org/i.test(String(host || ''));
}

export function parseTransport(value, fallback = 'both') {
  const v = String(value || fallback).trim().toLowerCase();
  return TRANSPORT_VALUES.has(v) ? v : fallback;
}

export function loadEnvFile(filePath = ENV_FILE) {
  const map = {};
  if (!fs.existsSync(filePath)) return map;
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i < 0) continue;
    const key = t.slice(0, i).trim();
    let val = t.slice(i + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    map[key] = val;
  }
  return map;
}

export function loadConfig(filePath = CONFIG_FILE) {
  const defaults = {
    version: 1,
    prefer: 'rest',
    transport: {
      jira: 'both',
      confluence: 'both',
      bitbucket: 'rest',
      github: 'both',
    },
  };
  if (!fs.existsSync(filePath)) return defaults;
  try {
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return {
      ...defaults,
      ...data,
      transport: { ...defaults.transport, ...(data.transport || {}) },
    };
  } catch {
    return defaults;
  }
}

export function effectiveTransport(service, cfg, env = process.env) {
  const key = `${service.toUpperCase()}_TRANSPORT`;
  const fromEnv = env[key];
  const raw = fromEnv || cfg.transport?.[service] || 'both';
  return parseTransport(raw);
}

export function usesRest(transport) {
  return transport === 'rest' || transport === 'both';
}

export function usesMcp(transport) {
  return transport === 'mcp' || transport === 'both';
}

/** Atlassian Rovo MCP applies when Cloud + any of jira/confluence wants MCP. */
export function shouldWriteAtlassianMcp(cfg, transport) {
  if (!cfg.jiraToken || !cfg.jiraEmail || !isAtlassianCloud(cfg.jiraHost)) return false;
  const j = parseTransport(transport.jira);
  const c = parseTransport(transport.confluence);
  const bb = parseTransport(transport.bitbucket);
  if (usesMcp(j) || usesMcp(c)) return true;
  if (usesMcp(bb) && isBitbucketCloudHost(cfg.bitbucketHost || '')) return true;
  if (usesMcp(bb) && !cfg.bitbucketHost) return true;
  return false;
}

export function shouldWriteGithubMcp(cfg, transport) {
  if (!cfg.githubToken) return false;
  return usesMcp(parseTransport(transport.github));
}

/** Why Atlassian Rovo MCP was not written (null = would write / did write). */
export function atlassianMcpSkipReason(cfg, transport) {
  if (shouldWriteAtlassianMcp(cfg, transport)) return null;
  const jHost = String(cfg.jiraHost || '').replace(/\/$/, '');
  const confHost = (
    cfg.confluenceHost || (isAtlassianCloud(cfg.jiraHost) ? cfg.jiraHost : '')
  ).replace(/\/$/, '');

  if (jHost && !isAtlassianCloud(jHost)) {
    return (
      'Jira is Server/DC (not *.atlassian.net). Atlassian Rovo MCP is Cloud-only — ' +
      'use REST (fetch-jira-issue.mjs + JIRA_* in integrations.env). ' +
      'Choosing mcp/both still saves REST transport for Jira.'
    );
  }
  if (confHost && !isAtlassianCloud(confHost)) {
    return (
      'Confluence is Server/DC. Rovo MCP is Cloud-only — use fetch-confluence-page.mjs + CONFLUENCE_* env.'
    );
  }
  if (!cfg.jiraToken) return 'Missing Jira / Atlassian API token.';
  if (isAtlassianCloud(jHost) && !looksLikeEmail(cfg.jiraEmail || '')) {
    return 'Cloud MCP needs a real JIRA_EMAIL (you@company.com) plus API token.';
  }
  const j = parseTransport(transport.jira);
  const c = parseTransport(transport.confluence);
  if (!usesMcp(j) && !usesMcp(c)) {
    return 'Transport is rest-only for Jira/Confluence (by choice or after Server/DC normalization).';
  }
  return 'Atlassian MCP not configured — check host, email, token, and transport.';
}

export function normalizeTransports(cfg, transport) {
  const out = {
    jira: parseTransport(transport.jira),
    confluence: parseTransport(transport.confluence),
    bitbucket: parseTransport(transport.bitbucket),
    github: parseTransport(transport.github),
  };
  if (cfg.jiraHost && !isAtlassianCloud(cfg.jiraHost) && usesMcp(out.jira)) {
    out.jira = 'rest';
  }
  if (cfg.jiraHost && !isAtlassianCloud(cfg.jiraHost) && usesMcp(out.confluence)) {
    out.confluence = 'rest';
  }
  const confHost =
    cfg.confluenceHost || (isAtlassianCloud(cfg.jiraHost) ? cfg.jiraHost : '');
  if (confHost && !isAtlassianCloud(confHost) && usesMcp(out.confluence)) {
    out.confluence = 'rest';
  }
  if (cfg.bitbucketHost && !isBitbucketCloudHost(cfg.bitbucketHost) && usesMcp(out.bitbucket)) {
    out.bitbucket = 'rest';
  }
  return out;
}

export function basicAuth(email, token) {
  return Buffer.from(`${email}:${token}`, 'utf8').toString('base64');
}

export function jiraAuthHeaders(env) {
  const host = (env.JIRA_HOST || '').replace(/\/$/, '');
  const token = env.JIRA_TOKEN || env.ATLASSIAN_API_TOKEN;
  const email = env.JIRA_EMAIL || env.ATLASSIAN_EMAIL;
  const headers = { Accept: 'application/json' };
  if (!token) return { host, headers, ok: false };
  if (isAtlassianCloud(host) && email) {
    headers.Authorization = `Basic ${basicAuth(email, token)}`;
  } else {
    headers.Authorization = `Bearer ${token}`;
  }
  return { host, headers, ok: Boolean(host && token) };
}

export function confluenceAuthHeaders(env) {
  const host = (
    env.CONFLUENCE_HOST ||
    (isAtlassianCloud(env.JIRA_HOST) ? env.JIRA_HOST : '')
  ).replace(/\/$/, '');
  const token = env.CONFLUENCE_TOKEN || env.JIRA_TOKEN || env.ATLASSIAN_API_TOKEN;
  const email = env.JIRA_EMAIL || env.ATLASSIAN_EMAIL;
  const headers = { Accept: 'application/json' };
  if (!token || !host) return { host, headers, ok: false };
  if (isAtlassianCloud(host) && email) {
    headers.Authorization = `Basic ${basicAuth(email, token)}`;
  } else {
    headers.Authorization = `Bearer ${token}`;
  }
  return { host, headers, ok: true };
}

export function extractJiraIssueKey(input) {
  const s = String(input || '').trim();
  const fromUrl = s.match(/\/browse\/([A-Z][A-Z0-9]+-\d+)/i);
  if (fromUrl) return fromUrl[1].toUpperCase();
  const key = s.match(/^([A-Z][A-Z0-9]+-\d+)$/i);
  return key ? key[1].toUpperCase() : null;
}

export function truncate(text, max = 4000) {
  const t = String(text || '').trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max)}\n… [truncated ${t.length - max} chars]`;
}

/** Atlassian Cloud REST/MCP wants account email — not API token or Basic base64. */
export function looksLikeEmail(value) {
  const s = String(value || '').trim();
  if (!s || s.length > 254) return false;
  if (/^basic\s+/i.test(s)) return false;
  if (!s.includes('@')) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

/** Drop mistaken token / Authorization header stored as JIRA_EMAIL. */
export function sanitizeJiraEmail(value) {
  const s = String(value || '').trim();
  if (!s) return null;
  if (looksLikeEmail(s)) return s;
  return null;
}

/**
 * Fix JIRA_EMAIL when user stored Basic base64 (email:token) or "Basic …" in the email field.
 * @returns {{ email: string|null, token: string|null, recovered: boolean }}
 */
export function recoverJiraEmailFromMisstored(value) {
  const s = String(value || '').trim();
  if (!s) return { email: null, token: null, recovered: false };
  if (looksLikeEmail(s)) return { email: s, token: null, recovered: false };

  let payload = s;
  if (/^basic\s+/i.test(s)) {
    payload = s.replace(/^basic\s+/i, '').trim();
  }

  if (looksLikeSecretCredential(payload) || /^[A-Za-z0-9+/=_-]+$/.test(payload)) {
    try {
      const decoded = Buffer.from(payload, 'base64').toString('utf8');
      const colon = decoded.indexOf(':');
      if (colon > 0) {
        const email = decoded.slice(0, colon).trim();
        const token = decoded.slice(colon + 1).trim();
        if (looksLikeEmail(email) && token) {
          return { email, token, recovered: true };
        }
      }
    } catch {
      /* not base64 */
    }
  }

  return { email: null, token: null, recovered: false };
}

/** True if value looks like a PAT / Basic base64 — must not show in email hints. */
export function looksLikeSecretCredential(value) {
  const s = String(value || '').trim();
  if (!s) return false;
  if (/^ATATT/i.test(s)) return true;
  if (/^ghp_|^github_pat_/i.test(s)) return true;
  if (/^basic\s+/i.test(s)) return true;
  if (!s.includes('@') && s.length >= 24 && /^[A-Za-z0-9+/=_-]+$/.test(s)) return true;
  return false;
}
