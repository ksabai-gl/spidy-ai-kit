import fs from 'node:fs';
import path from 'node:path';
import { renderTemplate, planGeneration } from './generate.mjs';

export function applyGeneration(scaffoldRoot, profile, { force = false } = {}) {
  const { packId, files, vars } = planGeneration(scaffoldRoot, profile);
  const root = profile.repoPath;
  const created = [];
  const skipped = [];

  for (const [relTarget, srcPath] of files.entries()) {
    if (relTarget.endsWith('.pack.md') || relTarget === 'README.pack.md') continue;
    const targetPath = path.join(root, relTarget);
    if (fs.existsSync(targetPath) && !force) {
      skipped.push(relTarget);
      continue;
    }
    const content = renderTemplate(fs.readFileSync(srcPath, 'utf8'), vars);
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, content, 'utf8');
    created.push(relTarget);
  }

  const scaffoldDir = path.join(root, '.scaffold-ai-context');
  fs.mkdirSync(scaffoldDir, { recursive: true });
  fs.writeFileSync(path.join(scaffoldDir, 'profile.json'), JSON.stringify(profile, null, 2));
  const report = buildReport(profile, { packId, created, skipped, vars });
  fs.writeFileSync(path.join(scaffoldDir, 'report.md'), report);
  created.push('.scaffold-ai-context/profile.json', '.scaffold-ai-context/report.md');

  return { packId, created, skipped };
}

function buildReport(profile, { packId, created, skipped, vars }) {
  return `# Scaffold AI context — report

- **Repo:** ${profile.repoName}
- **Pack:** ${packId}
- **Reference:** ${profile.referenceRepo}
- **Generated:** ${profile.generatedAt}

## Created
${created.map((f) => `- ${f}`).join('\n')}

## Skipped (use --force to overwrite)
${skipped.length ? skipped.map((f) => `- ${f}`).join('\n') : '- none'}

## Confirm manually
${(profile.confirm || []).length ? profile.confirm.map((c) => `- ${c}`).join('\n') : '- review AGENTS.md [CONFIRM] placeholders'}

## Optional skills
${vars.SKILLS_SUGGESTED}

\`\`\`powershell
${vars.SKILLS_INSTALL_CMD}
\`\`\`

## Next steps

1. Review \`AGENTS.md\` and fill [CONFIRM] rows.
2. Cursor workspace: add reference repo **${profile.referenceRepo}**.
3. Paste bootstrap prompt from \`context-kit/prompts/\`.
4. Run \`checklist-new-repo.md\`.
5. Commit when lead approves.
`;
}
