#!/usr/bin/env node
/**
 * /qa post-ids â€” heal post-modernization test id registries from the FE repo + key map, then optionally verify.
 *
 *   node <ai-kit>/scripts/run-qa-post-ids.mjs                    preview (scan + validate)
 *   node <ai-kit>/scripts/run-qa-post-ids.mjs --apply            write registry from key map
 *   node <ai-kit>/scripts/run-qa-post-ids.mjs --apply --verify --grep "TC-NUM-004" --project chromium-website
 *
 * Config: ~/.ai-kit/project.json â†’ postIdHeal (see templates/project.example.json). generic defaults are built in.
 * Writes .cursor/last-run/qa-post-ids.json in the test repo. No model.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lastRunDir } from './lib/last-run.mjs';
import { loadProject } from './lib/project.mjs';
import {
  applyKeyMapToRegistry,
  extractFeIds,
  parseKeyMapFromFillScript,
  parseRegistryTs,
  resolveProfilePaths,
  validateRegistryAgainstFe,
} from './lib/post-id-heal.mjs';
import { findSuiteDir, playwrightCli } from './run-qa-rerun.mjs';

const generic_POST_ID_HEAL = Object.freeze({
  frontendRoot: process.env.AIKIT_FE_ROOT || 'C:/webFD',
  profiles: Object.freeze([
    Object.freeze({
      name: 'numbers',
      feRoots: Object.freeze([
        'src/website/components/pages/Numbers',
        'src/admin/components/pages/NumberMonitoring',
      ]),
      registryFile: 'elements/postmodernization/numbers/numbers.ts',
      registryExport: 'numbersTestIds',
      keyMapFile: 'scripts/_fill-numbers-post-ids.mjs',
    }),
  ]),
});

export function postIdHealConfig(project = loadProject()) {
  const user = project.postIdHeal;
  if (!user || typeof user !== 'object') return { ...generic_POST_ID_HEAL, source: 'generic-default' };
  return {
    frontendRoot: user.frontendRoot || generic_POST_ID_HEAL.frontendRoot,
    profiles: Array.isArray(user.profiles) && user.profiles.length ? user.profiles : generic_POST_ID_HEAL.profiles,
    source: project.source || 'project.json',
  };
}

export function parseArgs(argv) {
  const opts = {
    apply: false,
    verify: false,
    profile: null,
    feRoot: null,
    grep: null,
    project: null,
    spec: null,
    workers: '1',
    help: false,
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--apply') opts.apply = true;
    else if (a === '--verify') opts.verify = true;
    else if (a === '--profile') opts.profile = argv[++i] || null;
    else if (a === '--fe-root') opts.feRoot = argv[++i] || null;
    else if (a === '--grep') opts.grep = argv[++i] || null;
    else if (a === '--project') opts.project = argv[++i] || null;
    else if (a === '--spec') opts.spec = argv[++i] || null;
    else if (a === '--workers') opts.workers = argv[++i] || '1';
    else if (a === '--help' || a === '-h') opts.help = true;
  }
  return opts;
}

function locatorCheckCmd(root) {
  const pkg = path.join(root, 'package.json');
  if (!fs.existsSync(pkg)) return null;
  const scripts = JSON.parse(fs.readFileSync(pkg, 'utf8')).scripts || {};
  if (scripts['check:locators']) return ['run', 'check:locators'];
  if (scripts['check:number-inventory-locators']) return ['run', 'check:number-inventory-locators'];
  return null;
}

function runNpm(root, args, extraEnv = {}) {
  const r = spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', args, {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, ...extraEnv },
    timeout: 600_000,
  });
  return { code: r.status ?? 1, stdout: r.stdout || '', stderr: r.stderr || '' };
}

export function runProfile(testRoot, profile, cfg, opts) {
  const resolved = resolveProfilePaths(profile, testRoot, opts.feRoot || cfg.frontendRoot);
  const report = {
    profile: resolved.name,
    registryExport: resolved.exportName,
    feRoots: resolved.feRoots,
    registryPath: resolved.registryPath,
    missingFeRoots: profile.feRoots
      .map((r) => (path.isAbsolute(r) ? r : path.join(opts.feRoot || cfg.frontendRoot || testRoot, r)))
      .filter((r) => !fs.existsSync(r)),
  };

  if (!resolved.feRoots.length) {
    report.error = 'No FE scan roots exist. Set postIdHeal.frontendRoot or AIKIT_FE_ROOT, or pass --fe-root.';
    return report;
  }
  if (!fs.existsSync(resolved.registryPath)) {
    report.error = `Registry not found: ${resolved.registryPath}`;
    return report;
  }

  const scan = extractFeIds(resolved.feRoots);
  const feIdSet = new Set(scan.staticIds);
  const registrySrc = fs.readFileSync(resolved.registryPath, 'utf8');
  const registry = parseRegistryTs(registrySrc, resolved.exportName);
  report.scan = {
    staticIdCount: scan.staticIds.length,
    autoPrefixCount: scan.autoPrefixes.length,
  };
  report.validate = validateRegistryAgainstFe(registry, feIdSet);

  if (resolved.keyMapPath && fs.existsSync(resolved.keyMapPath)) {
    const map = parseKeyMapFromFillScript(fs.readFileSync(resolved.keyMapPath, 'utf8'));
    report.keyMap = {
      path: resolved.keyMapPath,
      keys: map ? Object.keys(map).length : 0,
      parseError: map ? null : 'Could not parse const map = { â€¦ }',
    };
    if (map && opts.apply) {
      const applied = applyKeyMapToRegistry(registrySrc, resolved.exportName, map);
      report.apply = applied;
      if (applied.ok) fs.writeFileSync(resolved.registryPath, applied.text);
    }
  } else if (opts.apply) {
    report.apply = { ok: false, error: 'No keyMapFile or file missing â€” nothing to apply.' };
  }

  if (opts.verify) {
    const suiteDir = findSuiteDir(testRoot);
    const cli = suiteDir ? playwrightCli(suiteDir) : null;
    if (!cli) {
      report.verify = { ok: false, error: 'Playwright CLI not found in repo.' };
    } else {
      const args = [cli, 'test'];
      if (opts.spec) args.push(opts.spec);
      else args.push('tests');
      if (opts.project) args.push(`--project=${opts.project}`);
      args.push(`--workers=${opts.workers}`);
      if (opts.grep) args.push(`--grep=${opts.grep}`);
      const pw = spawnSync(process.execPath, args, {
        cwd: suiteDir,
        encoding: 'utf8',
        env: { ...process.env, QA_POST_MODERNIZATION: 'true' },
        timeout: 900_000,
      });
      report.verify = {
        ok: pw.status === 0,
        exitCode: pw.status ?? 1,
        command: `QA_POST_MODERNIZATION=true node ${args.join(' ')}`,
        tail: (pw.stdout || pw.stderr || '').slice(-4000),
      };
    }
    const loc = locatorCheckCmd(testRoot);
    if (loc) {
      const lc = runNpm(testRoot, loc, { QA_POST_MODERNIZATION: 'true' });
      report.locatorCheck = { script: loc.join(' '), ok: lc.code === 0, tail: (lc.stdout + lc.stderr).slice(-2000) };
    }
  }

  return report;
}

export function formatReport(results, opts) {
  const lines = ['# QA post-ids (post-modernization registry heal)', ''];
  for (const r of results) {
    lines.push(`## ${r.profile}`);
    if (r.error) {
      lines.push(r.error, '');
      continue;
    }
    const regKeys = Object.keys(
      parseRegistryTs(fs.readFileSync(r.registryPath, 'utf8'), r.registryExport),
    );
    lines.push(
      `FE scan: ${r.scan.staticIdCount} static id(s), ${r.scan.autoPrefixCount} automation prefix(es)`,
      `Registry: ${r.registryPath} (${r.registryExport}, ${regKeys.length} keys)`,
    );
    const v = r.validate;
    lines.push(
      `Validate: ${v.ok.length} id(s) found on FE Â· ${v.empty.length} empty Â· ${v.missingOnFe.length} missing on FE`,
    );
    if (v.empty.length) lines.push(`  Empty keys (first 15): ${v.empty.slice(0, 15).join(', ')}`);
    if (v.missingOnFe.length) {
      lines.push('  Registry values not in FE scan (stale?):');
      for (const row of v.missingOnFe.slice(0, 10))
        lines.push(`    ${row.key} â†’ ${row.id}`);
    }
    if (r.keyMap) {
      lines.push(`Key map: ${r.keyMap.path} (${r.keyMap.keys} entries)`);
      if (r.keyMap.parseError) lines.push(`  ${r.keyMap.parseError}`);
    }
    if (r.apply) {
      if (r.apply.ok) {
        lines.push(
          `Apply: wrote registry Â· filled=${r.apply.filled} cleared=${r.apply.cleared}`,
          `  Map keys not in registry: ${(r.apply.mapKeysNotInRegistry || []).join(', ') || '(none)'}`,
        );
      } else lines.push(`Apply failed: ${r.apply.error || 'unknown'}`);
    }
    if (r.verify) {
      lines.push(r.verify.ok ? 'Verify: Playwright PASSED' : `Verify: Playwright FAILED (exit ${r.verify.exitCode})`);
    }
    if (r.locatorCheck)
      lines.push(r.locatorCheck.ok ? 'Locator check: PASSED' : 'Locator check: FAILED');
    lines.push('');
  }
  lines.push('Full JSON: .cursor/last-run/qa-post-ids.json');
  if (!opts.apply) {
    lines.push('', 'To write registry values from the key map: add `--apply`.');
    lines.push('To re-run tests: `--apply --verify --grep "TC-â€¦" --project <name> --spec <file>`');
  }
  return lines.join('\n');
}

function main() {
  const opts = parseArgs(process.argv);
  if (opts.help) {
    console.log(`Usage: node run-qa-post-ids.mjs [--profile name] [--fe-root path] [--apply] [--verify] [--grep pat] [--project name] [--spec path]`);
    return 0;
  }
  const testRoot = process.cwd();
  const cfg = postIdHealConfig();
  const profiles = opts.profile
    ? cfg.profiles.filter((p) => p.name === opts.profile)
    : cfg.profiles;
  if (opts.profile && !profiles.length) {
    console.error(`Unknown profile "${opts.profile}". Config source: ${cfg.source}`);
    return 1;
  }
  const results = profiles.map((p) => runProfile(testRoot, p, cfg, opts));
  lastRunDir(testRoot);
  const out = {
    at: new Date().toISOString(),
    feRoot: opts.feRoot || cfg.frontendRoot,
    apply: opts.apply,
    verify: opts.verify,
    results,
  };
  fs.writeFileSync(path.join(testRoot, '.cursor', 'last-run', 'qa-post-ids.json'), `${JSON.stringify(out, null, 2)}\n`);
  console.log(formatReport(results, opts));
  const failed = results.some((r) => r.error || r.verify?.ok === false || r.locatorCheck?.ok === false);
  return failed ? 1 : 0;
}

const entry = process.argv[1] ? path.resolve(process.argv[1]) : '';
if (entry === fileURLToPath(import.meta.url)) process.exit(main());
