#!/usr/bin/env node
/**
 * Read-only slash-command list. No model, no repo changes.
 *
 *   node .cursor/scripts/run-help.mjs
 *   node .cursor/scripts/run-help.mjs <command>
 *   node .cursor/scripts/run-help.mjs flow
 */
import fs from 'node:fs';
import path from 'node:path';

const LIST = `Ticket flow (mandatory):
  /analyze-ticket   Read Jira, plan changes (no code)
  /analyze-repo     No Jira. Stack, tabs, deps, compare open folders
  /generate-code    Apply previewed changes
  /quality-gate     Lint / test / build
  /code-review      DoD check vs diff
  /commit           Draft + create a Conventional Commit
  /push-code        Push feature branch (no merge)
  /create-pr        Open Bitbucket PR (no merge)

Kit management:
  /setup-context        List child repos + print install command
  /setup-integrations   PAT setup (~/.ai-kit/) — node tools/ai-kit/setup-integrations.mjs
  /sync-context         Refresh one repo
  /sync-context-all     Refresh all repos that already have kit

Fixes / undo:
  /refine-analysis    Correct wrong plan
  /rollback-last      Undo last /generate-code
  /fix-terminal       Fix last recorded /quality-gate or test failure
  /address-review     Handle PR reviewer comments
  /update-context     Add lasting repo rule

Cross-repo & reports:
  /create-sdr         Solution Design Record (linked codebases)
  /cross-repo-ticket  One ticket, 2+ repos
  /final-report       Shareable ticket summary

Tests (only if this repo has the runner):
  /generate-unit-tests
  /generate-integration-tests
  /generate-e2e-tests
  /verify-ui          Live browser check (bounded to 3 fix cycles)

Type /help <command> for details · /help flow for the chain.`;

const FLOW = `Next-step chain:
  /analyze-ticket → /generate-code
  /generate-code → /generate-unit-tests (or the next test layer)
  /quality-gate → /code-review → /final-report
  /final-report → /commit → /push-code → /create-pr
  /quality-gate fail → /fix-terminal → /quality-gate (re-run)
  /address-review fixes → /push-code
Skip a test layer when this repo has no runner for it.`;

function main() {
  const topic = process.argv[2];
  if (!topic || topic === '--help' || topic === '-h') {
    console.log(LIST);
    process.exit(0);
  }
  if (topic === 'flow') {
    console.log(FLOW);
    process.exit(0);
  }
  if (!/^[a-z0-9-]+$/i.test(topic)) {
    console.error(`Unknown help topic: ${topic}`);
    process.exit(1);
  }
  const file = path.join(process.cwd(), '.cursor', 'commands', `${topic}.md`);
  if (!fs.existsSync(file)) {
    console.error(`No command file: .cursor/commands/${topic}.md`);
    process.exit(1);
  }
  const text = fs.readFileSync(file, 'utf8');
  const purpose = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#') && !line.startsWith('---'))
    .slice(0, 4)
    .join(' ');
  console.log(`Purpose: ${purpose || '(see the command file)'}`);
  console.log(`Full doc: .cursor/commands/${topic}.md`);
  process.exit(0);
}

main();
