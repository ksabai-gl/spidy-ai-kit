# QA context

_Optional per-repo file. Copy this template to `docs/testing/qa-context.md` in a test repo and fill it; the kit commands read it when it exists and otherwise detect the same facts from `playwright.config.*`, `package.json` and `AGENTS.md`._

Read by `/generate-ui-tests`, `/generate-api-tests`, `/generate-regression`, `/qa`, and their agents — only the section they need. Kept out of `AGENTS.md` so it is not sent on every prompt. Fill each `[CONFIRM]` line once, or write **N/A** with the reason.

## UI tests

Apply this section only when the change includes a Playwright spec in this repo.

[CONFIRM] suite folder · its `package.json` · `playwright.config.ts` · fixtures file · page-object path · login helper (or `storageState`) · run command.

Playwright + TypeScript, following `<ai-kit>/docs/testing/playwright-standards.md`. One screen. Page objects hold locators. Specs hold `expect`. Mock the API the way nearby specs do. Do not install Playwright.

## API tests

Apply this section only when the change includes an API test in this repo.

[CONFIRM] test path · how auth and base URL are read · run command.

Use the runner already here. One endpoint. Do not add Postman, JMeter, or a new framework.

## Regression

Apply this section only when this repo is the shared Playwright + TypeScript regression repo.

[CONFIRM] team folders · page-object path · how a spec is named · run command.

[CONFIRM] run report for `/qa triage`: Playwright JSON (`--reporter=json` output path) or the CSV the pipeline writes (Excel: Save As CSV).

One critical path. The nightly Excel report stays in the pipeline. Do not create that file.

