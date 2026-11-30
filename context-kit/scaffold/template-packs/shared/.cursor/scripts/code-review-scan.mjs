#!/usr/bin/env node
/**
 * Review scan for the areas in the change: frontend, backend, automation, API tests.
 * Changed lines only. Shared checks run on every area.
 *
 *   node .cursor/scripts/code-review-scan.mjs
 *   node .cursor/scripts/code-review-scan.mjs --base master
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { redactSnippet } from './code-review-redact.mjs';
import { countBySeverity, mergeAdvice, scoreFromCounts } from './code-review-score.mjs';
import { defaultBase, gitRef, runMeta } from './run-meta.mjs';
import { readAliases } from './run-qa-impact.mjs';

const SECRET_LINE = /(?:password|passwd|secret|api[_-]?key|private[_-]?key|access[_-]?token)\s*[:=]\s*(['"`])(?:(?!\1).){8,}\1/i;
const URL_CREDS = /:\/\/[^/\s'"`:]+:[^/\s'"`@]+@/;
const WEAK_TEST = /expect\(\s*true\s*\)\s*\.toBe\(\s*true\s*\)|assert(?:\.strictEqual)?\(\s*true\s*,\s*true\s*\)|\bassert\s+True\b|\bassert\s+true\b/i;
const SKIP_OR_ONLY = /\b(?:test|it|describe)\.(?:skip|only|fixme)\b|\b(?:xit|xdescribe|fit|fdescribe)\b|pytest\.mark\.(?:skip|skipif)|@(?:Disabled|Ignore)\b/;
const DEBUGGER = /^\s*debugger\s*;?\s*$/;
const UNSAFE_HTML = /dangerouslySetInnerHTML|\.innerHTML\s*=|javascript\s*:/i;
const EVAL = /\beval\s*\(/;
const CONSOLE_LOG = /\bconsole\.log\s*\(/;
const SWALLOW = /catch\s*(\([^)]*\))?\s*\{\s*\}|except\b[^:]*:\s*pass\b/;
const UNSAFE_EXEC = /\beval\s*\(|\bpickle\.loads\s*\(|\byaml\.load\s*\(/;
const FIXED_WAIT = /waitForTimeout\s*\(|\bThread\.sleep\s*\(|\btime\.sleep\s*\(|\bcy\.wait\s*\(\s*\d+/;
// Playwright false positives: checks that pass even when the feature is broken.
const PW_UNAWAITED = /^\s*expect\([^;]*\)\s*\.(?:not\.)?(?:toBeVisible|toBeHidden|toHaveText|toContainText|toHaveURL|toHaveTitle|toHaveCount|toHaveValue|toBeEnabled|toBeDisabled|toBeChecked|toHaveAttribute|toHaveClass)\(/;
const PW_ALWAYS_TRUE = /expect\([^;]*\b(?:locator|getBy[A-Z]\w*)\([^;]*\)\)\s*\.(?:toBeTruthy|toBeDefined|not\.toBeNull|not\.toBeUndefined)\(/;
const PW_NO_RETRY = /expect\(\s*await\s+[^;]*\.(?:isVisible|isHidden|isEnabled|isDisabled|isChecked|textContent|innerText|inputValue|count)\(\s*\)\s*\)/;
const PW_CONDITIONAL = /\bif\s*\(\s*!?\s*await\s+[^;]*\.(?:isVisible|isHidden|isEnabled|count)\(/;
// Fragile locators: break when the page layout or build changes.
export const PW_FRAGILE_LOCATOR = /:nth-(?:child|of-type)\(|\.nth\(\s*\d+\s*\)|(?:locator|\$\$?)\(\s*['"`](?:xpath=|\/\/|\(\/\/)|(?:locator|\$\$?)\(\s*['"`][^'"`]*(?:\s*>\s*[^'"`>]+){3,}['"`]|(?:locator|\$\$?)\(\s*['"`][^'"`]*(?:#|\[id=['"]?)[A-Za-z_-]*(?:\d{4,}|[a-f0-9]{8,}|:r[0-9a-z]+:)|(?:locator|\$\$?)\(\s*['"`][^'"`]*\.(?:css|sc|jss|makeStyles|emotion)-[a-z0-9]{4,}/i;
export const PW_FILE = /['"]@playwright\/test['"]|['"]playwright['"]|\bpage\.(?:goto|getBy\w+|locator)\(/;
const PAUSE = /\bpage\.pause\s*\(|\bcy\.pause\s*\(/;
const SECRET_FILE = /(^|\/)\.env$|\.(pem|p12|key)$|(^|\/)(id_rsa|credentials\.json)$/i;
const EXAMPLE_FILE = /\.(example|sample|template)$/i;
const SHARED_FILE = /(^|\/)(auth|login|shared|common)(\/|$)|\.(env)$|Dockerfile$|jenkinsfile$|azure-pipelines[^/]*\.ya?ml$|(^|\/)(application|appsettings)[^/]*\.(ya?ml|json)$/i;
const DUMMY = /\b(?:dummy|example|placeholder|test-secret|mask-me)\b/i;

const CHECKS = [
  { area: 'All', item: 'No hardcoded secret or secret file', rules: ['hardcoded-secret', 'secret-file', 'url-credentials'] },
  { area: 'All', item: 'No weak test (assert true / expect true)', rules: ['weak-test'] },
  { area: 'All', item: 'No skipped or .only test', rules: ['skipped-or-only-test'] },
  { area: 'All', item: 'No assertion removed or expected value changed without a confirmed requirement change', rules: ['assertion-removed-or-changed'] },
  { area: 'All', item: 'No debugger statement', rules: ['debugger'] },
  { area: 'Frontend', item: 'No unsafe HTML (dangerouslySetInnerHTML, innerHTML, javascript: URL)', rules: ['unsafe-html'] },
  { area: 'Frontend', item: 'No eval in UI code', rules: ['eval'] },
  { area: 'Frontend', item: 'No console.log left in UI code', rules: ['console-log'] },
  { area: 'Backend', item: 'No debug print (console.log, System.out, fmt.Print, dd, var_dump)', rules: ['debug-print'] },
  { area: 'Backend', item: 'No swallowed error (empty catch or except pass)', rules: ['swallowed-error'] },
  { area: 'Backend', item: 'No eval, pickle.loads, or unsafe yaml.load', rules: ['unsafe-exec'] },
  { area: 'Automation', item: 'No fixed sleep or waitForTimeout', rules: ['fixed-wait'] },
  { area: 'Automation', item: 'No pause left in the suite', rules: ['paused-test'] },
  { area: 'Automation', item: 'Playwright checks can fail (awaited, retrying, not always-true, not conditional)', rules: ['unawaited-assertion', 'always-true-assertion', 'non-retrying-assertion', 'conditional-assertion'] },
  { area: 'Automation', item: 'Stable locators (no nth / index, XPath, deep CSS chains, generated IDs or classes)', rules: ['fragile-locator'] },
  { area: 'API testing', item: 'No user:password embedded in a URL', rules: ['url-credentials'] },
  { area: 'API testing', item: 'No skipped API test', rules: ['skipped-or-only-test'] },
];

function parseArgs(argv) {
  const opts = { base: null };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--base') opts.base = argv[++i] || opts.base;
    else if (argv[i] === '--help' || argv[i] === '-h') opts.help = true;
  }
  if (!opts.base) opts.base = defaultBase();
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

function gitText(args) {
  const result = git(args);
  return result.status === 0 ? (result.stdout || '').trim() : '';
}

/**
 * Lines are compared from where this branch started (merge-base with the PR base) to the files on disk,
 * so committed, staged and unstaged changes are all scanned together. No merge-base (base branch missing):
 * HEAD → disk, which still covers staged + unstaged together.
 */
let DIFF_BASE = 'HEAD';

export function diffBaseFor(base) {
  return gitText(['merge-base', 'HEAD', gitRef(base)]) || 'HEAD';
}

function changedFiles(base) {
  const chunks = [
    gitText(['diff', '--name-only', `${gitRef(base)}...HEAD`]),
    gitText(['diff', '--name-only', '--cached']),
    gitText(['diff', '--name-only']),
    gitText(['ls-files', '--others', '--exclude-standard']),
  ];
  const files = new Set();
  for (const chunk of chunks) {
    for (const line of chunk.split(/\r?\n/).map((s) => s.trim()).filter(Boolean)) files.add(line);
  }
  return [...files];
}

function addedLines(file) {
  const untracked = git(['ls-files', '--error-unmatch', file]).status !== 0;
  if (untracked) {
    const text = readText(file);
    return text.split(/\r?\n/).map((textLine, index) => ({ line: index + 1, text: textLine }));
  }
  const diff = gitText(['diff', '-U0', DIFF_BASE, '--', file]);
  const lines = [];
  let next = 0;
  for (const row of diff.split(/\r?\n/)) {
    const hunk = row.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
    if (hunk) {
      next = Number(hunk[1]);
      continue;
    }
    if (row.startsWith('+') && !row.startsWith('+++')) {
      lines.push({ line: next, text: row.slice(1) });
      next += 1;
    }
  }
  return lines;
}

/** Lines removed by the change (tracked files only), with their old line numbers. */
function removedLines(file) {
  if (git(['ls-files', '--error-unmatch', file]).status !== 0) return [];
  const diff = gitText(['diff', '-U0', DIFF_BASE, '--', file]);
  const lines = [];
  let old = 0;
  for (const row of diff.split(/\r?\n/)) {
    const hunk = row.match(/^@@ -(\d+)(?:,\d+)? \+\d+(?:,\d+)? @@/);
    if (hunk) {
      old = Number(hunk[1]);
      continue;
    }
    if (row.startsWith('-') && !row.startsWith('---')) {
      lines.push({ line: old, text: row.slice(1) });
      old += 1;
    }
  }
  return lines;
}

const ASSERTION = /\bexpect\s*\(|\bassert(?:That|Equals|True|False|_?equal)?\s*[(.]|\bassert\s+\S|\.should\(|\bverify\s*\(/;

/**
 * An assertion line that the change removed and did not add back word-for-word: either deleted or its
 * expected value changed. A person must confirm the requirement changed — never just to get green.
 */
export function changedAssertions(removed, added) {
  const norm = (t) => t.replace(/\s+/g, ' ').trim();
  const kept = new Set(added.map((r) => norm(r.text)));
  return removed.filter((r) => ASSERTION.test(r.text) && !r.text.trim().startsWith('//') && !kept.has(norm(r.text)));
}

function readText(file) {
  const abs = path.join(process.cwd(), file);
  if (!fs.existsSync(abs)) return '';
  const stat = fs.statSync(abs);
  if (!stat.isFile() || stat.size > 200_000) return '';
  const buf = fs.readFileSync(abs);
  if (buf.includes(0)) return '';
  return buf.toString('utf8');
}

function fileName(file) {
  return file.replace(/\\/g, '/').split('/').pop();
}

function isTestFile(file) {
  const name = fileName(file);
  return /\.(test|spec)\.[jt]sx?$|_test\.go$|Test\.java$|Tests?\.cs$|^test_.*\.py$|_test\.py$/i.test(name);
}

function areaFor(file) {
  const f = file.replace(/\\/g, '/');
  const name = fileName(f);
  if (/(^|\/)(e2e|cypress|playwright|selenium|wdio|page-objects|pageobjects|automation)\//i.test(f) || /\.(e2e|cy)\.[jt]sx?$/i.test(name)) {
    return 'Automation';
  }
  if (/api[-_]tests?|\/tests?\/api\/|rest-assured|supertest/i.test(f) || /api\.(test|spec)\.[jt]sx?$/i.test(name) || /^test_.*api.*\.py$/i.test(name)) {
    return 'API testing';
  }
  if (/\.(tsx|jsx|vue|svelte)$/i.test(name) || /(^|\/)(components|hooks|views|ui)\//i.test(f)) return 'Frontend';
  if (/\.(java|kt|kts|cs|go|php|rb)$/i.test(name)) return 'Backend';
  if (/\.py$/i.test(name) && !isTestFile(f)) return 'Backend';
  if (/\.(ts|js|mjs|cjs)$/i.test(name) && !isTestFile(f) && /(^|\/)(src|server|app|api|controllers|routes|services|handlers|domain|internal)\//i.test(f)) {
    return 'Backend';
  }
  if (/(^|\/)(api|openapi|swagger)\.ya?ml$/i.test(f) || /appsettings.*\.json$/i.test(name)) return 'Backend';
  return 'All';
}

function debugPrint(file, text) {
  if (/\.php$/i.test(file)) return /\bdd\s*\(|\bdump\s*\(|\bvar_dump\s*\(|\bprint_r\s*\(/.test(text);
  if (/\.(java|kt|kts|cs)$/i.test(file)) return /\bSystem\.(out|err)\.print|\bprintStackTrace\s*\(|\bConsole\.Write/.test(text);
  if (/\.go$/i.test(file)) return /\bfmt\.Print/.test(text);
  if (/\.(ts|js|mjs|cjs)$/i.test(file)) return CONSOLE_LOG.test(text);
  return false;
}

function finding(file, line, severity, fixGate, rule, text, area) {
  return {
    severity,
    fixGate,
    area,
    location: `${file}:${line}`,
    rule,
    problem: redactSnippet(text).slice(0, 180),
  };
}

/** Resolve a relative import to a file on disk (.ts/.tsx/.js/.mjs/.cjs or index.*). */
let ALIASES = null;
/** tsconfig `paths` of this repo (read once), e.g. `@tests/*` → `tests/`. */
function repoAliases() {
  if (!ALIASES) ALIASES = readAliases(process.cwd());
  return ALIASES;
}

export function resolveImport(fromFile, spec, exists = (f) => fs.existsSync(path.join(process.cwd(), f)), aliases = repoAliases()) {
  let base;
  if (spec.startsWith('.')) base = path.posix.normalize(path.posix.join(path.posix.dirname(fromFile.replace(/\\/g, '/')), spec));
  else {
    const a = aliases.find((x) => spec.startsWith(x.prefix));
    if (!a) return null;
    base = path.posix.normalize(path.posix.join(a.target, spec.slice(a.prefix.length)));
  }
  for (const c of [base, ...['.ts', '.tsx', '.js', '.mjs', '.cjs', '.jsx'].map((e) => base + e), ...['ts', 'js'].map((e) => `${base}/index.${e}`)]) {
    if (exists(c)) return c;
  }
  return null;
}

/**
 * Playwright code: imports Playwright or drives a page — directly, or through a fixture / page object it
 * imports (two levels), e.g. `import { test } from '../fixtures'` where the fixture extends @playwright/test.
 */
export function usesPlaywright(file, read = readText, depth = 2, seen = new Set(), aliases) {
  if (seen.has(file)) return false;
  seen.add(file);
  const text = read(file) || '';
  if (PW_FILE.test(text)) return true;
  if (depth <= 0) return false;
  // With a custom reader (tests, in-memory sources) a file exists when the reader returns text for it.
  const exists = read === readText ? undefined : (f) => Boolean(read(f));
  for (const m of text.matchAll(/(?:import|export)\s[^'"`]*?from\s*['"`]([^'"`]+)['"`]|require\(\s*['"`]([^'"`]+)['"`]\s*\)/g)) {
    const target = resolveImport(file, m[1] || m[2], exists, aliases ?? (read === readText ? repoAliases() : []));
    if (target && usesPlaywright(target, read, depth - 1, seen, aliases)) return true;
  }
  return false;
}

function isPlaywrightFile(file, area) {
  if (!/\.[cm]?[jt]sx?$/i.test(file)) return false;
  if (area === 'Automation') return true;
  // Specs, page objects, fixtures and helpers that use Playwright — directly or via a fixture they import.
  return usesPlaywright(file);
}

function scanFile(file) {
  let area = areaFor(file);
  const playwright = isPlaywrightFile(file, area);
  if (playwright) area = 'Automation';
  const findings = [];
  if (SECRET_FILE.test(file) && !EXAMPLE_FILE.test(file)) {
    findings.push(finding(file, 1, 'Critical', 'mandatory', 'secret-file', 'Secret file is in the change.', area));
  }
  const added = addedLines(file);
  if (isTestFile(file) || playwright) {
    for (const row of changedAssertions(removedLines(file), added)) {
      findings.push(finding(file, row.line, 'High', 'mandatory', 'assertion-removed-or-changed', `removed or changed: ${row.text.trim()} — confirm the requirement changed`, area));
    }
  }
  for (const row of added) {
    const text = row.text;
    if (!text.trim() || text.trim().startsWith('//') || text.trim().startsWith('#')) continue;
    const hit = matchLine(file, area, text, playwright);
    if (hit) findings.push(finding(file, row.line, hit.severity, hit.fixGate, hit.rule, text, area));
  }
  return findings;
}

function matchLine(file, area, text, playwright = false) {
  if (SECRET_LINE.test(text) && !DUMMY.test(text)) {
    return { severity: 'Critical', fixGate: 'mandatory', rule: 'hardcoded-secret' };
  }
  if (URL_CREDS.test(text) && (area === 'API testing' || area === 'Backend')) {
    return { severity: 'Critical', fixGate: 'mandatory', rule: 'url-credentials' };
  }
  if (WEAK_TEST.test(text)) return { severity: 'High', fixGate: 'mandatory', rule: 'weak-test' };
  if (SKIP_OR_ONLY.test(text)) return { severity: 'High', fixGate: 'mandatory', rule: 'skipped-or-only-test' };
  if (DEBUGGER.test(text)) return { severity: 'Medium', fixGate: 'recommended', rule: 'debugger' };
  if (area === 'Frontend' && UNSAFE_HTML.test(text)) {
    return { severity: 'High', fixGate: 'mandatory', rule: 'unsafe-html' };
  }
  if (area === 'Frontend' && EVAL.test(text)) return { severity: 'High', fixGate: 'mandatory', rule: 'eval' };
  if (area === 'Frontend' && !isTestFile(file) && CONSOLE_LOG.test(text)) {
    return { severity: 'Low', fixGate: 'recommended', rule: 'console-log' };
  }
  if (area === 'Backend' && !isTestFile(file) && debugPrint(file, text)) {
    return { severity: 'Medium', fixGate: 'recommended', rule: 'debug-print' };
  }
  if (area === 'Backend' && SWALLOW.test(text)) {
    return { severity: 'Medium', fixGate: 'recommended', rule: 'swallowed-error' };
  }
  if (area === 'Backend' && UNSAFE_EXEC.test(text)) {
    return { severity: 'High', fixGate: 'mandatory', rule: 'unsafe-exec' };
  }
  if (playwright && PW_ALWAYS_TRUE.test(text)) {
    return { severity: 'High', fixGate: 'mandatory', rule: 'always-true-assertion' };
  }
  if (playwright && PW_UNAWAITED.test(text)) {
    return { severity: 'High', fixGate: 'mandatory', rule: 'unawaited-assertion' };
  }
  if (playwright && PW_NO_RETRY.test(text)) {
    return { severity: 'Medium', fixGate: 'mandatory', rule: 'non-retrying-assertion' };
  }
  if (playwright && PW_CONDITIONAL.test(text)) {
    return { severity: 'Medium', fixGate: 'mandatory', rule: 'conditional-assertion' };
  }
  if (playwright && PW_FRAGILE_LOCATOR.test(text)) {
    return { severity: 'Medium', fixGate: 'recommended', rule: 'fragile-locator' };
  }
  if (area === 'Automation' && FIXED_WAIT.test(text)) {
    return { severity: 'High', fixGate: 'mandatory', rule: 'fixed-wait' };
  }
  if (area === 'Automation' && PAUSE.test(text)) {
    return { severity: 'High', fixGate: 'mandatory', rule: 'paused-test' };
  }
  return null;
}

function buildChecklist(files, findings) {
  const present = new Set(files.map(areaFor));
  return CHECKS.map((check) => {
    const active = check.area === 'All' ? files.length > 0 : present.has(check.area);
    if (!active) return { ...check, result: 'N/A', evidence: 'No files in this area' };
    const hit = findings.find((item) => check.rules.includes(item.rule) && (check.area === 'All' || item.area === check.area));
    if (!hit) return { ...check, result: 'PASS', evidence: '' };
    return { ...check, result: 'FAIL', evidence: hit.location };
  });
}

function printReport(doc) {
  const counts = doc.score.counts;
  const areas = [...new Set(doc.files.map(areaFor))].filter((area) => area !== 'All');
  console.log('# Code review scan');
  console.log('');
  console.log('| Item | What |');
  console.log('|---|---|');
  console.log(`| Files | ${doc.files.length} |`);
  console.log(`| Areas | ${areas.length ? areas.join(', ') : 'shared checks only'} |`);
  console.log(`| Critical | ${counts.Critical} |`);
  console.log(`| High | ${counts.High} |`);
  console.log(`| Medium | ${counts.Medium} |`);
  console.log(`| Low | ${counts.Low} |`);
  console.log(`| Score | ${doc.score.total} / ${doc.score.max} (target ${doc.score.target}) |`);
  console.log(`| Merge | ${doc.merge.mergeRecommendation} |`);
  console.log('');
  console.log('| Area | Check | Result |');
  console.log('|---|---|---|');
  for (const row of doc.checklist) {
    const evidence = row.evidence ? ` ${row.evidence}` : '';
    console.log(`| ${row.area} | ${row.item} | ${row.result}${evidence} |`);
  }
  console.log('');
  if (doc.findings.length) {
    console.log('| Severity | Location | Rule |');
    console.log('|---|---|---|');
    for (const item of doc.findings) {
      console.log(`| ${item.severity} | ${item.location} | ${item.rule} |`);
    }
    console.log('');
  }
  if (doc.shared.length) {
    console.log('| Shared or config | Confirm |');
    console.log('|---|---|');
    for (const file of doc.shared) console.log(`| ${file} | intended change |`);
    console.log('');
  }
  console.log('Reply yes to create the review PDF.');
  console.log('Next: /final-report');
}

function main() {
  const opts = parseArgs(process.argv);
  if (opts.help) {
    console.log('code-review-scan.mjs [--base master]');
    process.exit(0);
  }
  DIFF_BASE = diffBaseFor(opts.base);
  const files = changedFiles(opts.base);
  const findings = files.flatMap(scanFile);
  const shared = files.filter((file) => SHARED_FILE.test(file) && !EXAMPLE_FILE.test(file));
  const counts = countBySeverity(findings);
  const doc = {
    files,
    areas: [...new Set(files.map(areaFor))],
    findings,
    checklist: buildChecklist(files, findings),
    shared,
    score: scoreFromCounts(counts),
    merge: mergeAdvice(counts, findings),
  };
  const dir = path.join(process.cwd(), '.cursor', 'last-run');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'code-review-scan.json'), JSON.stringify({ ...doc, ...runMeta() }, null, 2));
  printReport(doc);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  main();
}
