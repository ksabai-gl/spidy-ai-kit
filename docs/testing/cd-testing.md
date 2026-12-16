# CD testing

CD tests prove the build **after deploy**: subsystem UI (`/generate-ui-tests`), subsystem API (`/generate-api-tests`), the shared regression suite (`/generate-regression`), and any smoke / acceptance suite this repo already has. The kit uses only suites and CI files that already exist.

## Commands

| You type                            | Does                                                                                                                                                                                | Model? |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| `/qa <KEY> cd`                      | `qa-scope` picks UI / API / regression for the change → testers preview → yes → write                                                                                               | yes    |
| `/qa cd`                            | Lists the suites: `package.json` scripts named smoke / subsystem / acceptance / sanity / post-deploy run by default; Playwright suite folders and other scripts run only when named | no     |
| `/qa cd <test-env-url> [suite] yes` | Runs the default suites (or the named one) against that environment with `CI=true` and `BASE_URL` / `API_BASE_URL` / `TEST_BASE_URL` / `PLAYWRIGHT_BASE_URL` set                    | no     |
| `/qa cd stage`                      | Prints a pipeline-stage preview for the CI file already here (GitHub Actions, or the CI file already here)                                                                          | no     |

Terminal: `node <ai-kit>/scripts/run-cd-tests.mjs [--apply --env <url>] [--suite <id>] [--stage]`.

## In the pipeline (no model)

The suite scripts also run in CI after the test stage, so every run gets a triage summary:

```
npx playwright test --reporter=json,html   # or keep your reporters and add json (PLAYWRIGHT_JSON_OUTPUT_NAME=results.json)
node <ai-kit>/scripts/run-qa-triage.mjs results.json
```

Archive `docs/reports/qa-triage.md` with the build. JUnit XML or a CSV export works too.

## Rules

- The URL must look like a test environment (test, qa, dev, staging, uat, localhost). Anything else is refused. There is no production override.
- Your tests read other env names (for example `HOST` + `SERVER_PORT`)? Map them in `sdlc.config.json` → `"cd": { "env": { "HOST": "{origin}", "SERVER_PORT": "{port}" } }`.
- Secrets, tokens and test users stay in env.
- No suite → **N/A**. No CI file → **N/A**. The kit never creates a CI system or installs a runner.
- A pipeline stage is a **preview**. A lead adds it in a separate PR, after the deploy step.
- The nightly regression Excel report stays in the pipeline. The kit does not create that file.
- Results go to `.cursor/last-run/cd.json` and into `/qa report`.
