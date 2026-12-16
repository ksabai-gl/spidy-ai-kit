#!/usr/bin/env node
/**
 * REST fetch for linked Confluence pages (Server/DC or Cloud).
 * Usage: node fetch-confluence-page.mjs <pageId|full URL>
 */
import fs from 'node:fs';
import { ENV_FILE, confluenceAuthHeaders, isAtlassianCloud, loadEnvFile, truncate } from './integration-lib.mjs';

function applyEnv(map) {
  for (const [k, v] of Object.entries(map)) {
    if (v && process.env[k] === undefined) process.env[k] = v;
  }
}

function parsePageId(arg) {
  const s = String(arg || '').trim();
  const urlMatch = s.match(/pageId=(\d+)/i) || s.match(/\/pages\/(\d+)/i);
  if (urlMatch) return urlMatch[1];
  if (/^\d+$/.test(s)) return s;
  return null;
}

async function main() {
  const arg = process.argv[2];
  if (!arg || arg === '--help' || arg === '-h') {
    console.log('Usage: node fetch-confluence-page.mjs <pageId|Confluence URL>');
    process.exit(arg ? 0 : 1);
  }
  const pageId = parsePageId(arg);
  if (!pageId) {
    console.error('Could not parse Confluence page id from argument.');
    process.exit(1);
  }
  if (fs.existsSync(ENV_FILE)) applyEnv(loadEnvFile());
  const { host, headers, ok } = confluenceAuthHeaders(process.env);
  if (!ok) {
    console.error('Missing CONFLUENCE_HOST / token. Run setup-integrations.mjs --api.');
    process.exit(1);
  }
  const cloud = isAtlassianCloud(host);
  const pathSuffix = cloud
    ? `/wiki/rest/api/content/${pageId}?expand=body.storage,version`
    : `/rest/api/content/${pageId}?expand=body.storage,version`;
  const res = await fetch(`${host}${pathSuffix}`, { headers, signal: AbortSignal.timeout(20000) });
  if (!res.ok) {
    console.error(`Confluence HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
    process.exit(1);
  }
  const data = await res.json();
  const html = data.body?.storage?.value || '';
  const plain = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  console.log(
    JSON.stringify(
      {
        id: data.id,
        title: data.title || '',
        version: data.version?.number,
        body: truncate(plain, 8000)
      },
      null,
      2
    )
  );
}

main().catch((e) => {
  console.error(
    e.name === 'TimeoutError' ? 'No answer in 20 s. Check VPN and the host in ~/.ai-kit/integrations.env.' : e.message
  );
  process.exit(1);
});
