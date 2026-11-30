# QA scripts — {{REPO_NAME}}

Every row runs as a script in the hook — no model, no tokens. Read this only when a hook is off (then run the same script in the terminal) or when you need the details. The `/qa` command itself is `.cursor/commands/qa.md`.

| You type | Script | What it does |
|---|---|---|
| `/qa affected` | `.cursor/scripts/select-affected-tests.mjs` | Script picks the **existing** tests that cover the changed files → preview → `yes` runs them. `full` = whole suite; `api` / `ui` = that area. Writes nothing |
| `/qa cd` | `.cursor/scripts/run-cd-tests.mjs` | Script lists post-deploy suites (smoke, subsystem, acceptance, sanity, post-deploy scripts; Playwright suites only by name) and CI files |
| `/qa cd <test-env-url> [suite] yes` | `.cursor/scripts/run-cd-tests.mjs` | Script runs the default suites (or the named one) against that environment. Production is always refused |
| `/qa cd stage` | `.cursor/scripts/run-cd-tests.mjs` | Script prints a pipeline-stage preview for the CI file already in this repo |
| `/qa report` · `/qa report yes` | `.cursor/scripts/run-qa-report.mjs` | Script builds the QA report · `yes` writes the PDF |
| `/qa triage [report]` | `.cursor/scripts/run-qa-triage.mjs` | Script groups and ranks failed tests from a run report (Playwright JSON, JUnit XML, or CSV — Excel: Save As CSV), cleans the errors, and labels each group's type |
| `/qa impact [files]` | `.cursor/scripts/run-qa-impact.mjs` | Script lists the specs and modules that use the changed files (page objects, helpers, fixtures) and the risk. Bare = every change on the branch since the base (`--base`, else `prBase`, else master). A changed Playwright config or global setup lists every spec in that suite |
| `/qa rerun group <n>` · `/qa rerun <test title>` · add `yes` | `.cursor/scripts/run-qa-rerun.mjs` | Script re-runs failed tests with no retries (3× each, `x5` for more) and compares with the original failure: reproducible, flaky, not reproduced, environment, inconclusive. Bare = preview. Runs only when every base URL in the config is a known test URL; a production URL, an unset env variable or an expression it cannot read refuses the run — add the test URL (`/qa rerun group 2 https://qa.example.com yes`, or `--target`). Suites that pick the site by an environment name (`ENVIRONMENT=stage` in a `package.json` test script) run with that value; choose another with `env=<name>` (`/qa rerun group 2 env=sandbox yes`). Production names and shell values (`ENV` / `ENVIRONMENT` / `TEST_ENV` = prod) are refused |
| `/qa history [--runs N]` | `.cursor/scripts/run-qa-history.mjs` | Script shows trends across the runs `/qa triage` has seen: pass rate, flaky candidates (pass in some runs, fail in others), tests failing every run they were in (a run without the test counts as absent, not passed), groups that keep coming back. Never skips a test |
| `/qa locators [folder]` | `.cursor/scripts/run-qa-locators.mjs` | Script finds fragile locators in **every** Playwright file and ranks page objects by how many specs use them |
| `/qa coverage [cases.csv or KEY]` | `.cursor/scripts/run-qa-coverage.mjs` | Script lists tests and their test-case IDs; with a test-case CSV (or `/qa <KEY> csv` output) it shows which cases are automated, not automated, or manual |
| `/qa preflight [test-url]` | `.cursor/scripts/run-qa-preflight.mjs` | Script checks config, test folder, Playwright and browsers installed, base URL reachable, env variables set (names only), saved login file, global setup |

Bare = show or preview; `yes` = run where the row says so. `/qa triage`, `/qa impact`, `/qa preflight`, `/qa history`, `/qa locators` and `/qa coverage` only read, so they run at once.
