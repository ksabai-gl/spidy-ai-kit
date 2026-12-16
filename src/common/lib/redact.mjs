/**
 * Output redaction for the hybrid scripts. Env VALUES are never read for display; this protects the few places a
 * source snippet or URL could carry a secret (a finding's code line, a base URL with credentials).
 */
const SECRET_KEY = '(?:password|passwd|pwd|secret|token|api[-_]?key|apikey|answer|authorization|bearer|cookie|session)';
const KEYED = new RegExp(`(${SECRET_KEY}\\w*["'\`]?\\s*[:=]\\s*)(["'\`])[^"'\`]{2,}\\2`, 'gi');
const LONG_TOKEN = /\b[A-Za-z0-9+/_-]{32,}={0,2}(?![A-Za-z0-9+/_-])/g;
const URL_USERINFO = /(\b[a-z][a-z0-9+.-]*:\/\/)[^\s/@'"`]+:[^\s/@'"`]*@/gi;

export function redactLine(text, max = 140) {
  let s = String(text ?? '')
    .replace(/\s+/g, ' ')
    .trim();
  s = s.replace(URL_USERINFO, '$1***@');
  s = s.replace(KEYED, '$1$2***$2');
  s = s.replace(LONG_TOKEN, (m) => (/^[a-z]+$/i.test(m) || (m.includes('/') && m.length < 48) ? m : '***'));
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

/** Host only (no scheme, credentials, path or query). Returns null when the value is not a URL. */
export function hostOf(value) {
  const v = String(value ?? '')
    .trim()
    .replace(/^['"`]|['"`]$/g, '');
  if (!v || /\$\{|\{\{|<[^>]+>/.test(v)) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(v) ? v : `https://${v}`);
    return u.hostname.toLowerCase() || null;
  } catch {
    return null;
  }
}
