# Static admin — Makefile + Docker

## Bundle workflow

Source files under `scripts/common/` are merged/minified into a bundle (often `scripts/common.js`).

| Step | Command |
|------|---------|
| After JS edits | `{{BUNDLE_CMD}}` |
| Windows without `make` | `{{BUNDLE_CMD_ALT}}` |

Do **not** edit the bundled output file directly when sources exist — change sources and rebuild.

## Docker workflow

| Step | Command |
|------|---------|
| Build image | `{{BUILD_CMD}}` |
| Run locally | `{{DOCKER_UP_CMD}}` |
| Stop | `{{DOCKER_DOWN_CMD}}` |

Read `Dockerfile` and `docker-compose.yml` for ports and proxy config before claiming a URL.

## Manual verify

No Playwright/Cypress in this repo. After changes:

1. Rebuild bundle if JS changed
2. Rebuild Docker image if needed
3. Open the app in a browser and exercise the changed flow
4. Record what you verified in `/final-report`

## Do not

- Run `npm install` or invent `package.json` scripts
- Add Vitest/Jest/Playwright without team approval
- Skip the bundle step after editing `scripts/common/*`
