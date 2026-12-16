/**
 * Tiny argv parser shared by the hybrid scripts (zero dependencies).
 *   parseArgs(argv, { bool: ['json'], string: ['repo'] }) → { flags, rest, errors }
 * Accepts `--flag`, `--key value`, `--key=value`. Unknown flags are reported in `errors` (exit 2 in the CLIs).
 */
export function parseArgs(argv, spec = {}) {
  const bool = new Set(spec.bool || []);
  const str = new Set(spec.string || []);
  const flags = {};
  const rest = [];
  const errors = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--') {
      rest.push(...argv.slice(i + 1));
      break;
    }
    if (!a.startsWith('--')) {
      rest.push(a);
      continue;
    }
    const eq = a.indexOf('=');
    const key = (eq === -1 ? a.slice(2) : a.slice(2, eq)).trim();
    const inline = eq === -1 ? undefined : a.slice(eq + 1);
    if (bool.has(key)) {
      flags[key] = inline === undefined ? true : !/^(0|false|no)$/i.test(inline);
    } else if (str.has(key)) {
      const value = inline !== undefined ? inline : argv[++i];
      if (value === undefined || (inline === undefined && String(value).startsWith('--'))) {
        errors.push(`--${key} needs a value`);
        if (value !== undefined) i--;
      } else flags[key] = value;
    } else {
      errors.push(`unknown option --${key}`);
    }
  }
  return { flags, rest, errors };
}

/** True when this module is the process entry point (`node script.mjs`). */
export function isMain(metaUrl) {
  try {
    return (
      new URL(metaUrl).pathname.replace(/^\/([A-Za-z]:)/, '$1').toLowerCase() ===
      process.argv[1].replace(/\\/g, '/').toLowerCase()
    );
  } catch {
    return false;
  }
}

/** Print + exit helper for usage errors (exit code 2). */
export function usageError(tool, errors, usage) {
  process.stderr.write(`${tool}: ${errors.join('; ')}\n${usage}\n`);
  return 2;
}
