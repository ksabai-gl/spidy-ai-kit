# Playwright + TypeScript standards — {{REPO_NAME}}

Read by `/generate-ui-tests`, `/generate-regression`, `/generate-e2e-tests` (Playwright repos) and their agents. Goal: **a test that passes only when the feature works.** A green run that would also be green with the feature broken is a false positive and counts as a failure.

## 1. Read before writing (cite each path in the preview)

| Read | Take from it |
|------|--------------|
| `playwright.config.ts` (or `.js`) | `testDir`, `use.baseURL`, `use.storageState`, `projects`, `timeout`, `expect.timeout`, `retries`, `webServer`, `globalSetup` |
| Fixtures file (`test.extend`, often `fixtures.ts`) | Which `test` / `expect` to import, ready-made pages, users, API clients |
| 2 nearest specs · 2 page objects | Naming, tags, mocking style, data setup and cleanup |

Import `test` and `expect` from the repo's fixtures file when one exists, otherwise from `@playwright/test`. Never edit the config or fixtures unless the preview lists that file and the user says yes.

## 2. Assertions that can fail

- **Always `await` a web-first assertion:** `await expect(locator).toBeVisible()`, `toHaveText`, `toHaveURL`, `toHaveCount`, `toHaveValue`. An un-awaited `expect` passes silently.
- **Never** `expect(await locator.isVisible()).toBe(true)` — it does not retry and races the page. Use `await expect(locator).toBeVisible()`.
- **Never** `expect(locator).toBeTruthy()` / `toBeDefined()` — a locator object is always truthy.
- **No conditional checks:** no `if (await x.isVisible()) { expect(...) }`. The test must know the state it expects.
- **Assert the outcome, not the click.** After the action, check the result the ticket asks for (saved row, new URL, message text, changed value). "Page loaded" is not an outcome.
- Each test has at least one `expect` after its last action. ≤ 5 expects per test.
- When the result comes from the server, wait for it: `const res = page.waitForResponse(...)`, act, then `expect((await res).status()).toBe(200)` before the UI check.
- No `try / catch` around an action or `expect`. No `expect.soft` unless nearby specs use it.

## 3. Locators

- Prefer `getByRole` (with `name`), `getByLabel`, `getByPlaceholder`, `getByTestId` — whichever the nearby page objects use.
- No XPath, no `nth()` / index chains, no long CSS paths, no generated class names.
- Locators live in page objects. Specs hold the `expect`.

## 4. Waiting and timing

- No `waitForTimeout`, no fixed sleeps, no `page.pause()`.
- Do not raise `timeout` or `expect.timeout` to make a test pass.
- Do not use `{ force: true }` on a click unless a nearby spec does and the reason is written in the preview.
- Use `page.goto('/path')` with the config's `baseURL`. Never hard-code a host.

## 5. Isolation and data

- Each test runs alone and in any order. No shared mutable state between tests.
- Create data with a unique name (`Date.now()` or the repo's helper), preferably through the `request` fixture or an existing API helper, and remove it in `afterEach` or `finally`.
- Log in through `storageState` or the existing login helper. No credentials in the spec; secrets come from env.
- `test.describe.serial` only when nearby specs already use it.

## 6. Mocks

- Subsystem UI tests may mock with `page.route` the way the nearest spec does.
- **Never mock the thing under test.** If the ticket changes the save API, do not fulfil that call with a fake success.
- Regression tests do not mock the backend.

## 7. Clean suite

- No `test.only`, `describe.only`, `test.skip`, `test.fixme` left in.
- Tags (`@smoke`, `@regression`) follow the repo's existing tags.

## 8. Prove it (in the preview and after writing)

- Preview table includes **Fails when** for each expect — the broken behaviour that would turn it red. No answer = drop the expect.
- Run command: the suite's own script, with `--retries=0 --repeat-each=3` added for the new spec only. Example: `npx playwright test ui-tests/orders.spec.ts --retries=0 --repeat-each=3`.
- The run must show the new tests **ran**: "0 tests" / "No tests found" / skipped > 0 is a failure, not a pass.
- `/code-review` flags un-awaited, always-true, non-retrying and conditional assertions as findings.

## 9. Config and test data shared between modules

One site runs many modules. A setting one test needs can break another.

- **Set the precondition inside the test (or a fixture) and restore it after.** A test that makes a field mandatory, or changes a sort, grouping or saved template, puts the old value back in `afterEach` / fixture teardown — even when the test fails.
- Prefer **dedicated test data**: its own record, saved view, template, or user, created by the test or a setup script, instead of the site's default.
- Never assume order (grouping, list sort, "first row"). Set it, or find the row by a unique value.
- Before changing a shared page object, fixture, helper or setup file, run `/qa impact` and re-run every module it lists with `--retries=0`.
- A config change on the test site itself (not in code) is written down in the fix preview and in the PR, so other module owners know.

## 10. Keeping the suite green (`/qa triage` → `/qa fix`)

- Check setup first when many tests fail at once: `/qa preflight` (URL, login file, env names, installs).
- Triage groups are **suspected** causes. `/qa rerun group <n> yes` confirms them with no retries; fix only **reproducible** failures.
- Fix the **highest-priority group first** — one locator or config fix often clears several tests.
- Fix only **test-side** causes: locator / UI change, config / test data, timing. **Flaky** (passes on re-run) and **environment** failures are reported, not patched. An **assertion** failure with the element found may be a real product bug: the expected value stays, a person decides.
- A fix is done only when the failing tests **and** every spec from `/qa impact` pass with `--retries=0`.
- Between releases: `/qa history` shows flaky candidates and recurring failures; `/qa locators` lists fragile locators to replace before the next UI change breaks them.
- Put the test-case ID in the test title or a `{ type: 'issue', description: '<ID>' }` annotation, so `/qa coverage` can match it exactly.
