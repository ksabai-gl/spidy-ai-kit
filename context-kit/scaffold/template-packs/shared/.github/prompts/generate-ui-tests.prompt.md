---
mode: 'agent'
description: Subsystem UI - one screen in this frontend repo, Playwright + TypeScript.
---

# Generate UI tests - {{REPO_NAME}}

**One screen in this frontend repo.** Playwright + TypeScript. **Not** unit. **Not** component + MSW. **Not** a login-to-logout journey. **Not** the shared regression repo.

**HARD GATE:** Preview (**Will apply** vs **Will ignore**) -> **stop**. Write only the "Will apply" rows after **yes / apply / go**.

This command does **not** use `run-tests.mjs`. The preview prints the script already in that suite folder. Do not install Playwright. Do not add it to the root manifest.

## Before you write

1. Read only the **UI tests** section of `docs/testing/qa-context.md` (older repos: that section of `AGENTS.md`).
2. Find the suite folder: its own `package.json`, `@playwright/test`, `playwright.config.ts`, the fixtures file, page objects, and a login helper. Cite those paths. Use the config's `baseURL` and `storageState`.
3. If this repo has no such folder, **stop**. Do not create a framework.
4. If this repo is the shared regression repo, **stop**. Use `/generate-regression`.
5. One screen from the ticket. Mock the API the way the nearest spec already mocks it.

Read at most **2** specs and **2** page objects.

## Rules

Follow [`docs/testing/playwright-standards.md`](../../docs/testing/playwright-standards.md) - a test must fail when the feature is broken.

- Page objects hold locators and actions. The spec holds `expect`.
- Reuse the login helper. Do not copy a second login.
- `await` every `expect`; web-first assertions only (`await expect(locator).toBeVisible()`), never `expect(await x.isVisible())`, never a truthy check on a locator, never an `if` around an `expect`.
- Assert the result the ticket asks for, not just that the page loaded. Do not mock the call under test.
- No `waitForTimeout`, no `test.only` / `describe.only` / `test.fixme`, no skip that hides a failure.
- A created record has a unique name and is removed in `finally` or `afterEach`.
- Secrets stay in env. Do not paste env values into the spec.
- Do not edit production `src/`.

## Turn 1 - Preview

| Section | Content |
|---------|---------|
| Will apply | spec path · page-object path · screen · ≤ 5 expects |
| Fails when | each expect -> the broken behaviour that turns it red |
| Will ignore | path · why |
| Run command | script already in that folder's `package.json`, plus `--retries=0 --repeat-each=3` for the new spec. 0 tests run = fail |

**Stop.**

## Turn 2 - Apply

Write only the Will apply files inside the suite folder.

## Do not

- Install packages or invent Playwright, Cypress, or Selenium
- Cover a full user journey
- Create the nightly Excel report
- Treat this as the next step after `/generate-code`

Next: none. Run the printed command.
