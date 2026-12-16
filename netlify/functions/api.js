/**
 * Netlify Function: dashboard API (cloud / static deploy)
 * Full features require the local dashboard server (`npm run dashboard`).
 */

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
};

function json(statusCode, body) {
  return {
    statusCode,
    headers: JSON_HEADERS,
    body: JSON.stringify(body),
  };
}

/** Resolve /api/foo/bar from Netlify path variants */
function parseApiPath(event) {
  const raw = event.path || event.rawUrl || '';
  const fromFunction = raw.match(/\/\.netlify\/functions\/api(?:\/(.*))?$/);
  if (fromFunction) {
    const rest = (fromFunction[1] || '').replace(/\/$/, '');
    return rest ? `/${rest}` : '/';
  }
  const fromApi = raw.match(/\/api(?:\/(.*))?$/);
  if (fromApi) {
    const rest = (fromApi[1] || '').replace(/\/$/, '');
    return rest ? `/${rest}` : '/';
  }
  const params = event.pathParameters;
  if (params?.splat) return `/${params.splat}`;
  return '/';
}

const cloudOverview = () => ({
  project: { name: 'Cloud', source: 'remote', rules: [], ticketSystem: null, overlay: null },
  kitVersion: '3.1.0',
  kitDir: '',
  settings: {
    reportsDir: '',
    prRepos: [],
    allowEdits: false,
    theme: 'auto',
    settingsFile: '',
    defaultTools: [],
  },
  reportsFound: false,
  repos: [],
  reviews: [],
  history: [],
  ideas: 0,
  integrations: { github: { ok: false, reason: 'Connect a local agent or run the dashboard locally' } },
  catalog: { commands: [], agents: [], skills: [] },
  models: { choices: [], recommended: [], tasks: {} },
  scriptCommands: [],
  nativePicker: false,
  kit: { dir: '', installed: true },
  terminalOnly: [],
  ruleScopes: [],
  pulse: { runs: 0, findings: 0, lastRun: null },
  stale: false,
  apiVersion: 18,
  startedAt: new Date().toISOString(),
  claude: false,
  actions: {},
  jobs: [],
  cloudMode: true,
  message:
    'Read-only cloud view. Run `npm run dashboard` locally (or connect the tunnel agent) for jobs, reviews, and GitHub actions.',
});

const GET_STUBS = {
  '/overview': () => cloudOverview(),
  '/jobs': () => [],
  '/queue': () => [],
  '/projects': () => [],
  '/pulse': () => ({ pulse: { runs: 0, findings: 0, lastRun: null }, running: 0, stale: false }),
  '/settings': () => ({
    theme: 'auto',
    allowEdits: false,
    repos: [],
    instructions: {},
    cloudMode: true,
  }),
  '/repos': () => ({ repos: [] }),
  '/reviews': () => [],
  '/history': () => [],
  '/ideas': () => [],
  '/catalog': () => ({ commands: [], agents: [], skills: [] }),
  '/integrations': () => ({
    github: { configured: false },
    services: [],
    cloudMode: true,
  }),
  '/guardrails': () => ({ items: [] }),
  '/evals': () => ({ suites: [] }),
  '/custom': () => ({ rules: [], commands: [], agents: [] }),
};

function matchGet(path) {
  const base = path.split('?')[0];
  if (GET_STUBS[path]) return GET_STUBS[path];
  if (GET_STUBS[base]) return GET_STUBS[base];
  if (/^\/jobs\/[\w-]+$/.test(base)) return () => json(404, { error: 'no such job' });
  if (/^\/jobs\/[\w-]+\/stream$/.test(base)) return () => json(404, { error: 'job stream unavailable in cloud mode' });
  return null;
}

export const handler = async (event) => {
  const apiPath = parseApiPath(event);
  const pathOnly = apiPath.split('?')[0];

  try {
    if (event.httpMethod === 'GET') {
      const stub = matchGet(apiPath) || matchGet(pathOnly);
      if (stub) {
        const result = stub();
        if (result?.statusCode) return result;
        return json(200, result);
      }
      return json(404, { error: `Endpoint ${pathOnly} is not available in cloud mode`, cloudMode: true });
    }

    if (event.httpMethod === 'POST') {
      if (event.headers['x-aikit'] !== '1' && event.headers['X-Aikit'] !== '1') {
        return json(403, { error: 'missing header' });
      }
      return json(503, {
        error: 'This action requires the local dashboard server or connected agent',
        cloudMode: true,
        hint: 'Run npm run dashboard locally and use the tunnel, or open the kit on localhost.',
      });
    }

    return json(405, { error: 'method not allowed' });
  } catch (error) {
    console.error('API Error:', error);
    return json(500, { error: error.message });
  }
};