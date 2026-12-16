// Integration utilities shared across integrations
import fs from 'fs';

export function basicAuth(email, token) {
  return Buffer.from(`${email}:${token}`).toString('base64');
}

export function githubApiBase(host) {
  if (!host || host === 'https://api.github.com') return 'https://api.github.com';
  return `${host}/api/v3`;
}

export function isAtlassianCloud(host) {
  return host && (host.includes('.atlassian.net') || host.includes('jira.com'));
}

export function parseTransport(value) {
  const v = String(value).toLowerCase().trim();
  return v === 'mcp' ? 'mcp' : v === 'both' ? 'both' : 'rest';
}

export function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const content = fs.readFileSync(filePath, 'utf8');
  const env = {};
  content.split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...valueParts] = trimmed.split('=');
      if (key) env[key.trim()] = valueParts.join('=').trim();
    }
  });
  return env;
}
