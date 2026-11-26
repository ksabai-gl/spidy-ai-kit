---
mode: 'agent'
description: Subsystem API - one endpoint in this BFF or service, using the runner already in the repo.
---

# Generate API tests - {{REPO_NAME}}

**One endpoint in this BFF or service.** Use the runner already here (pytest, REST Assured, JUnit, or the HTTP tests this repo already runs). **Not** a browser spec. **Not** Postman. **Not** a new framework.

**HARD GATE:** Preview (**Will apply** vs **Will ignore**) -> **stop**. Write only the "Will apply" rows after **yes / apply / go**.

This command does **not** use `run-tests.mjs`. The preview prints the test command already in this repo. Do not install pytest, Java, or Playwright.

## Before you write

1. Read only the **API tests** section of `docs/testing/qa-context.md` (older repos: that section of `AGENTS.md`).
2. Find existing API tests, and how they read auth and the base URL. Cite the paths.
3. If this repo has no API test runner, **stop**. Do not add one.
4. If this is a frontend repo or the shared regression repo, **stop**.
5. One endpoint from the ticket. Match the style of the nearest API test.

Read at most **2** existing API tests.

## Rules

- Assert the status and the fields the ticket names.
- A created record has a unique name and is removed afterwards.
- No fixed sleep, no focused-only run, no skip that hides a failure.
- Secrets, tokens, and the base URL stay in env.
- Do not edit production handlers to make the test pass.

## Turn 1 - Preview

| Section | Content |
|---------|---------|
| Will apply | test path · endpoint · runner · ≤ 5 asserts |
| Will ignore | path · why |
| Run command | command already in this repo |

**Stop.**

## Turn 2 - Apply

Write only the Will apply test. Do not add a client, collection, or load script.

## Do not

- Invent Postman, Swagger runs, JMeter, or a second test stack
- Generate a case tracker or an Excel sheet
- Treat this as the next step after `/generate-code`

Next: none. Run the printed command.
