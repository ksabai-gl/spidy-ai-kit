import fs from 'node:fs';
import path from 'node:path';
import { renderTemplate, planGeneration } from './generate.mjs';

/** Rich context the script must not replace unless --overwrite-agents. */
export function isProtectedContextFile(relTarget) {
  const n = String(relTarget).replace(/\\/g, '/');
  if (n === 'AGENTS.md' || n === 'CLAUDE.md') return true;
  if (n.endsWith('/AGENTS.md')) return true;
  if (n === '.github/copilot-instructions.md') return true;
  return false;
}

export function applyGeneration(scaffoldRoot, profile, { force = false, overwriteAgents = false } = {}) {
  const { packId, files, vars } = planGeneration(scaffoldRoot, profile);
  const root = profile.repoPath;
  const created = [];
  const skipped = [];
  const protectedSkipped = [];
  const overwritten = [];

  for (const [relTarget, srcPath] of files.entries()) {
    if (relTarget.endsWith('.pack.md') || relTarget === 'README.pack.md') continue;
    const targetPath = path.join(root, relTarget);
    const exists = fs.existsSync(targetPath);

    if (exists && isProtectedContextFile(relTarget) && !overwriteAgents) {
      protectedSkipped.push(relTarget);
      continue;
    }
    if (exists && !force) {
      skipped.push(relTarget);
      continue;
    }

    const content = renderTemplate(fs.readFileSync(srcPath, 'utf8'), vars);
    const dir = ensureParentDir(targetPath, { force });
    if (!dir.ok) {
      skipped.push(`${relTarget} (${dir.reason})`);
      continue;
    }
    fs.writeFileSync(targetPath, content, 'utf8');
    if (exists) overwritten.push(relTarget);
    created.push(relTarget);
  }

  const scaffoldDir = path.join(root, '.scaffold-ai-context');
  fs.mkdirSync(scaffoldDir, { recursive: true });
  fs.writeFileSync(path.join(scaffoldDir, 'profile.json'), JSON.stringify(profile, null, 2));
  const report = buildReport(profile, { packId, created, skipped, protectedSkipped, overwritten, vars });
  fs.writeFileSync(path.join(scaffoldDir, 'report.md'), report);
  created.push('.scaffold-ai-context/profile.json', '.scaffold-ai-context/report.md');

  return { packId, created, skipped, protectedSkipped, overwritten };
}

/**
 * Create parent folders for a file. On Windows, `mkdirSync({ recursive: true })` throws EEXIST
 * when a *file* already occupies that path (e.g. old `npx skills` left
 * `.claude/skills/tanstack-query-best-practices` as a file, but we need a folder + SKILL.md).
 * Never crash the whole apply — skip, or with --force rename the file to `*.legacy`.
 */
function ensureParentDir(targetPath, { force = false } = {}) {
  const dir = path.dirname(targetPath);
  if (fs.existsSync(dir)) {
    const st = fs.statSync(dir);
    if (st.isDirectory()) return { ok: true };
    if (st.isFile()) {
      if (!force) {
        return {
          ok: false,
          reason: `file already exists at folder path — remove it or re-run with --force --confirm-overwrite (will rename to .legacy)`,
        };
      }
      fs.renameSync(dir, `${dir}.legacy`);
    }
  }
  try {
    fs.mkdirSync(dir, { recursive: true });
  } catch (err) {
    if (err && err.code === 'EEXIST' && fs.existsSync(dir) && fs.statSync(dir).isDirectory()) {
      return { ok: true };
    }
    throw err;
  }
  return { ok: true };
}

function buildReport(profile, { packId, created, skipped, protectedSkipped, overwritten, vars }) {
  const protectedBlock = protectedSkipped.length
    ? protectedSkipped.map((f) => `- ${f}`).join('\n')
    : '- none';
  const overwrittenBlock = overwritten.length
    ? overwritten.map((f) => `- ${f}`).join('\n')
    : '- none';

  return `# Scaffold AI context — report

- **Repo:** ${profile.repoName}
- **Pack:** ${packId}
- **Reference:** ${profile.referenceRepo}
- **Generated:** ${profile.generatedAt}

## Created / updated
${created.map((f) => `- ${f}`).join('\n')}

## Overwritten (needed --force --confirm-overwrite)
${overwrittenBlock}

## Skipped (already existed; no --force)
${skipped.length ? skipped.map((f) => `- ${f}`).join('\n') : '- none'}

## Protected (kept). Use --overwrite-agents only if you intend to replace them
${protectedBlock}

## Confirm manually
${(profile.confirm || []).length ? profile.confirm.map((c) => `- ${c}`).join('\n') : '- review AGENTS.md [CONFIRM] placeholders'}

## Skills generated (detected for this stack: ${vars.SKILLS_SUGGESTED})
${vars.SKILLS_TABLE}

## Next steps

1. Review \`AGENTS.md\` and fill [CONFIRM] rows.
2. Cursor workspace: add reference repo **${profile.referenceRepo}**.
3. Paste bootstrap prompt from \`context-kit/prompts/\`.
4. Run \`checklist-new-repo.md\`.
5. Commit when lead approves.

Commands **must not** create or edit files until the user approves (see \`docs/command-rules.md\`). To refresh command files without wiping AGENTS.md: \`--apply --force --confirm-overwrite\`. Never \`--overwrite-agents\` on a rich \`AGENTS.md\`.
`;
}
