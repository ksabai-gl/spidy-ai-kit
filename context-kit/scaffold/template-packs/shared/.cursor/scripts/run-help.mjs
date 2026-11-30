#!/usr/bin/env node
/**
 * Read-only slash-command list. No model, no repo changes.
 *
 *   node .cursor/scripts/run-help.mjs
 *   node .cursor/scripts/run-help.mjs <command>
 *   node .cursor/scripts/run-help.mjs flow
 *   node .cursor/scripts/run-help.mjs advanced
 */
import fs from 'node:fs';
import path from 'node:path';

const ADVANCED = `Ticket flow (mandatory):
  /analyze-ticket   Read Jira, plan changes (no code)
  /generate-code    Apply previewed changes
  /quality-gate     Lint / test / build
  /code-review      DoD check vs diff
  /commit           Ask, then commit, push, or open the PR

Kit management:
  /setup-context        List child repos + print install command
  /setup-integrations   PAT setup (~/.ai-kit/) — node tools/ai-kit/setup-integrations.mjs
  /sync-context         Refresh one repo
  /sync-context-all     Refresh all repos that already have kit

Fixes / undo:
  /update-context     Add lasting repo rule

Cross-repo & reports:
  /create-sdr         Solution Design Record (linked codebases)
  /cross-repo-ticket  One ticket, 2+ repos
  /final-report       Shareable ticket summary

Tests (only if this repo has the runner):
  /generate-unit-tests
  /generate-integration-tests
  /generate-e2e-tests

CD (not the ticket path; Playwright + TypeScript for UI and regression):
  /generate-ui-tests
  /generate-api-tests
  /generate-regression

Type /help <command> for details · /help flow for the chain.`;

const LIST = `Daily (agent mode):
  /ticket   Plan → code → tests, a yes before every write
  /check    Gate → review → report (script, no model)
  /ship     Commit → push → PR (script, never merges) · /ship comments reads PR review comments
  /ticket <KEY> review   Preview fixes for open PR review comments
  /help     This list (Claude Code: /kit-help — its built-in /help takes the name)
  Plain words work too: "work on ATS-123", "only API tests", "raise the PR".
  "check my changes", "ship it", "run affected tests" are answered by the hook with no model turn.

QA:
  /qa <KEY> [unit|integration|e2e|ui|api|regression|cd|all]
  /qa affected · /qa cd · /qa report   (scripts, no model)
  /qa triage [report]   Group + rank failed tests (script)   "triage the failures"
  /qa fix group <n>     Fix failing tests, test-side only (agent)
  /qa impact            Which specs use the changed files (script)
  /qa rerun group <n>   Re-run with no retries: reproducible or flaky? (script)
  /qa preflight         Check URL, login file, env, installs before a run (script)
  /qa history           Pass-rate trend, flaky candidates, recurring failures (script)
  /qa locators          Fragile locators across the suite, ranked by impact (script)
  /qa coverage [csv]    Which test cases are automated (script)
  /qa <KEY> ui from-recording   Recording → page objects + spec

Setup:
  /setup    integrations · context · sync · sync-all

Leads:
  /cross-repo-ticket  One ticket, 2+ repos
  /create-sdr         Solution Design Record
  /update-context     Add a lasting repo rule

Advanced: /help advanced — the step commands the agents use
  (/analyze-ticket, /generate-code, /generate-*-tests, /quality-gate, /code-review, /final-report, /commit).
Type /help <command> for details · /help flow for the chain.`;

const FLOW = `Agent mode:
  /ticket → /check → /ship        (QA: /qa <KEY> → /qa report yes)

Next-step chain (step commands):
  /analyze-ticket → /generate-code
  /generate-code → /generate-unit-tests (or the next test layer)
  /quality-gate → /code-review → /final-report
  /final-report → /commit
  /quality-gate fail → /quality-gate address → /quality-gate yes
Skip a test layer when this repo has no runner for it.`;

function main() {
  const topic = process.argv[2];
  if (!topic || topic === '--help' || topic === '-h') {
    console.log(LIST);
    process.exit(0);
  }
  if (topic === 'advanced') {
    console.log(ADVANCED);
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
