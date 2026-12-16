/**
 * Post-modernization test-id heal: scan the FE repo for `id` attributes, validate / fill
 * `elements/postmodernization/*` registries from a key→id map, optional Playwright verify.
 * No model. Used by run-qa-post-ids.mjs and the dashboard.
 */
import fs from 'node:fs';
import path from 'node:path';

const CODE = /\.(js|jsx|ts|tsx|vue)$/i;
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'coverage', '__tests__']);

/** @param {string} dir @param {string[]} acc */
export function walkCodeFiles(dir, acc = []) {
  if (!dir || !fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name) || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkCodeFiles(p, acc);
    else if (CODE.test(e.name) && !/\.test\./.test(e.name)) acc.push(p);
  }
  return acc;
}

/**
 * @param {string[]} roots Absolute FE folders.
 * @returns {{ staticIds: string[], staticById: Record<string, string[]>, autoPrefixes: string[], autoByPrefix: Record<string, string[]> }}
 */
export function extractFeIds(roots) {
  const staticById = new Map();
  const autoByPrefix = new Map();
  for (const root of roots) {
    for (const file of walkCodeFiles(root)) {
      const t = fs.readFileSync(file, 'utf8');
      const rel = file.replace(/\\/g, '/');
      for (const m of t.matchAll(/\bid\s*=\s*["']([^"']+)["']/g)) {
        const id = m[1];
        if (!staticById.has(id)) staticById.set(id, []);
        staticById.get(id).push(rel);
      }
      for (const m of t.matchAll(
        /numberAutomationId\(\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]+)['"]/g,
      )) {
        const prefix = `${m[1]}-num-${m[2]}-${m[3]}`;
        if (!autoByPrefix.has(prefix)) autoByPrefix.set(prefix, []);
        autoByPrefix.get(prefix).push(rel);
      }
    }
  }
  const uniqFiles = (list) => [...new Set(list)].sort();
  return {
    staticIds: [...staticById.keys()].sort(),
    staticById: Object.fromEntries(
      [...staticById.entries()].map(([id, files]) => [id, uniqFiles(files)]),
    ),
    autoPrefixes: [...autoByPrefix.keys()].sort(),
    autoByPrefix: Object.fromEntries(
      [...autoByPrefix.entries()].map(([p, files]) => [p, uniqFiles(files)]),
    ),
  };
}

/**
 * @param {string} text Registry source.
 * @param {string} exportName e.g. numbersTestIds
 * @returns {Record<string, string>}
 */
export function parseRegistryTs(text, exportName) {
  const re = new RegExp(`export\\s+const\\s+${exportName}\\s*=\\s*\\{`);
  const start = text.search(re);
  if (start < 0) return {};
  let i = text.indexOf('{', start);
  let depth = 0;
  let end = -1;
  for (; i < text.length; i++) {
    const c = text[i];
    if (c === '{') depth++;
    else if (c === '}') {
      depth--;
      if (depth === 0) {
        end = i;
        break;
      }
    }
  }
  if (end < 0) return {};
  const body = text.slice(text.indexOf('{', start) + 1, end);
  const out = {};
  const pairRe = /([A-Za-z0-9_]+)\s*:\s*'([^']*)'/g;
  let m;
  while ((m = pairRe.exec(body))) {
    if (m[1] === 'as') continue;
    out[m[1]] = m[2];
  }
  return out;
}

/** Parse `const map = { key: 'id', ... };` from scripts like _fill-numbers-post-ids.mjs */
export function parseKeyMapFromFillScript(text) {
  const anchor = text.indexOf('const map = {');
  if (anchor < 0) return null;
  let i = text.indexOf('{', anchor);
  let depth = 0;
  let end = -1;
  for (; i < text.length; i++) {
    const c = text[i];
    if (c === '{') depth++;
    else if (c === '}') {
      depth--;
      if (depth === 0) {
        end = i;
        break;
      }
    }
  }
  if (end < 0) return null;
  const body = text.slice(text.indexOf('{', anchor) + 1, end);
  const map = {};
  const pairRe = /^\s*([A-Za-z0-9_]+)\s*:\s*'([^']*)'\s*,?\s*$/gm;
  let m;
  while ((m = pairRe.exec(body))) map[m[1]] = m[2];
  return map;
}

/**
 * @param {string} src Registry file text
 * @param {string} exportName
 * @param {Record<string, string>} map key → FE id (empty string clears)
 */
export function applyKeyMapToRegistry(src, exportName, map) {
  const keys = new Set(Object.keys(map));
  const unknown = new Set(Object.keys(map));
  let filled = 0;
  let cleared = 0;
  const missingInMap = [];
  const re = new RegExp(`export\\s+const\\s+${exportName}\\s*=\\s*\\{`);
  if (!re.test(src)) {
    return { ok: false, error: `export const ${exportName} not found`, text: src };
  }
  const keyRe = /^(\s+)([A-Za-z0-9_]+):\s*'[^']*',?\s*$/gm;
  const next = src.replace(keyRe, (full, indent, key) => {
    if (key === 'as') return full;
    if (!keys.has(key)) {
      const val = parseRegistryTs(src, exportName)[key];
      if (val === '') missingInMap.push(key);
      return full;
    }
    unknown.delete(key);
    const val = map[key];
    if (typeof val === 'string' && val.length) {
      filled++;
      return `${indent}${key}: '${val}',`;
    }
    cleared++;
    return `${indent}${key}: '',`;
  });
  return {
    ok: true,
    text: next,
    filled,
    cleared,
    missingInMap: missingInMap.sort(),
    mapKeysNotInRegistry: [...unknown].sort(),
  };
}

/**
 * @param {Record<string, string>} registry
 * @param {Set<string>} feIds
 */
export function validateRegistryAgainstFe(registry, feIds) {
  const empty = [];
  const missingOnFe = [];
  const ok = [];
  for (const [key, id] of Object.entries(registry)) {
    if (!id) {
      empty.push(key);
      continue;
    }
    if (!feIds.has(id)) missingOnFe.push({ key, id });
    else ok.push(key);
  }
  return { empty: empty.sort(), missingOnFe, ok };
}

/** @param {{ frontendRoot?: string, feRoots: string[], registryFile: string, registryExport: string, keyMapFile?: string, name?: string }} profile */
export function resolveProfilePaths(profile, testRepoRoot, feRootOverride) {
  const feRoot = feRootOverride || profile.frontendRoot || '';
  const roots = profile.feRoots.map((r) =>
    path.isAbsolute(r) ? r : feRoot ? path.join(feRoot, r) : path.join(testRepoRoot, r),
  );
  return {
    feRoots: roots.filter((r) => fs.existsSync(r)),
    registryPath: path.join(testRepoRoot, profile.registryFile),
    keyMapPath: profile.keyMapFile ? path.join(testRepoRoot, profile.keyMapFile) : null,
    exportName: profile.registryExport,
    name: profile.name || profile.registryExport,
  };
}