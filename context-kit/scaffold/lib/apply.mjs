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

/** Where the kit's own AGENTS rules go when the repo keeps its own AGENTS.md. */
export const KIT_AGENTS = 'docs/ai-kit-agents.md';
const KIT_RULE = '.cursor/rules/ai-kit.mdc';

/** True when the repo has its own AGENTS.md that the kit did not write (no kit marker). */
export function hasOwnAgents(root) {
  const f = path.join(root, 'AGENTS.md');
  if (!fs.existsSync(f)) return false;
  return !/ai-context-kit/.test(fs.readFileSync(f, 'utf8'));
}

/**
 * Next to a repo's own AGENTS.md, the kit rules are written to docs/ai-kit-agents.md and loaded by the tools:
 * new CLAUDE.md includes it, new copilot-instructions links it, and a Cursor rule always applies it.
 */
function linkKitAgents(relTarget, content) {
  if (relTarget === 'CLAUDE.md') return content.replace('@AGENTS.md', `@AGENTS.md\n@${KIT_AGENTS}`);
  if (relTarget === '.github/copilot-instructions.md') {
    return content.replace(/\n/, `\n\n> This repo keeps its own \`AGENTS.md\`. The AI kit commands and rules are in [\`${KIT_AGENTS}\`](../${KIT_AGENTS}).\n`);
  }
  return content;
}

export function applyGeneration(scaffoldRoot, profile, { force = false, overwriteAgents = false } = {}) {
  const { packId, files, vars } = planGeneration(scaffoldRoot, profile);
  const root = profile.repoPath;
  const created = [];
  const skipped = [];
  const protectedSkipped = [];
  const overwritten = [];
  const ownAgents = !overwriteAgents && hasOwnAgents(root);
  const entries = [...files.entries()];
  if (ownAgents) {
    const agentsSrc = files.get('AGENTS.md');
    if (agentsSrc) entries.push([KIT_AGENTS, agentsSrc]);
    entries.push([KIT_RULE, null]);
  }

  for (const [relTarget, srcPath] of entries) {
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

    let content = srcPath
      ? renderTemplate(fs.readFileSync(srcPath, 'utf8'), vars)
      : `---\ndescription: AI kit commands and rules for this repo (the repo keeps its own AGENTS.md).\nalwaysApply: true\n---\n\nFollow \`${KIT_AGENTS}\` for the AI kit slash commands, approval rules and plain-prompt mapping. Where it differs from \`AGENTS.md\` on code conventions, \`AGENTS.md\` wins.\n`;
    if (ownAgents) content = linkKitAgents(relTarget, content);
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
  const report = buildReport(profile, { packId, created, skipped, protectedSkipped, overwritten, vars, ownAgents });
  fs.writeFileSync(path.join(scaffoldDir, 'report.md'), report);
  created.push('.scaffold-ai-context/profile.json', '.scaffold-ai-context/report.md');

  return { packId, created, skipped, protectedSkipped, overwritten, ownAgents };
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

function buildReport(profile, { packId, created, skipped, protectedSkipped, overwritten, vars, ownAgents = false }) {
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

${ownAgents ? `## Your AGENTS.md was kept

The kit rules are in \`${KIT_AGENTS}\`. A new \`CLAUDE.md\` includes it, a new Copilot file links it, and \`${KIT_RULE}\` makes Cursor apply it. If \`CLAUDE.md\` already existed, add the line \`@${KIT_AGENTS}\` to it.

` : ''}## Confirm manually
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
