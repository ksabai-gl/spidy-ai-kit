/**
 * Enums and status constants
 * Industry-standard constant export
 */

// Severity levels for findings
export const SEVERITY = ['Critical', 'High', 'Medium', 'Low'];

// Priority levels for feedback
export const PRIORITIES = ['High', 'Medium', 'Low'];

// PR states
export const PR_STATES = {
  OPEN: 'open',
  CLOSED: 'closed',
  ALL: 'all'
};

// Review states
export const REVIEW_STATES = {
  PASSED: 'passed',
  FAILED: 'failed',
  RUNNING: 'running'
};

// Job states
export const JOB_STATES = {
  RUNNING: 'running',
  PASSED: 'passed',
  FAILED: 'failed',
  QUEUED: 'queued'
};

// Theme modes
export const THEMES = [
  ['light', 'Light'],
  ['dark', 'Dark'],
  ['auto', 'Auto']
];

// Command groups
export const CMD_GROUPS = ['review', 'test', 'rere', 'admin', 'other'];

// Kind labels for different command types
export const KIND_LABEL = {
  review: 'reviews',
  tests: 'tests',
  agents: 'agents',
  ask: 'chat'
};

// Scope lens mapping
export const SCOPE_LENS = {
  ui: 'ui-testing',
  api: 'api-testing',
  frontend: 'frontend',
  backend: 'backend'
};

// Priority chips styling
export const PRIO_CHIP = {
  High: 'bad',
  Medium: 'outline',
  Low: 'ok'
};

// Source labels
export const SRC_LABEL = {
  person: 'person',
  codeant: 'CodeAnt',
  copilot: 'Copilot',
  coderabbit: 'CodeRabbit',
  sonar: 'Sonar',
  codacy: 'Codacy',
  'github-actions': 'GitHub Actions',
  bot: 'bot'
};

// Verdict chip styling
export const VERDICT_CHIP = {
  VALID: 'bad',
  STALE: 'outline',
  WRONG: 'ok',
  'FALSE POSITIVE': 'ok'
};

// Rule targets
export const RULE_TARGETS = [
  { id: 'review', label: 'Code review', desc: 'What reviewers should check' },
  { id: 'ci', label: 'CI guardrails', desc: 'What CI should prevent or warn on' },
  { id: 'test', label: 'Testing', desc: 'Test setup, running, results' }
];

// API version
export const PAGE_API_VERSION = 12;

// Colors for visualization
export const PALETTE = ['#3b5bdb', '#e8590c', '#2b8a3e', '#ae3ec9', '#1098ad', '#d6336c', '#5c940d', '#f08c00'];
