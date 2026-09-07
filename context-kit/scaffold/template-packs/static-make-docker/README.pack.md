# static-make-docker

For **legacy static HTML/JS admin tools** — Makefile bundles sources (often Closure Compiler),
Docker/nginx serves the app. No `package.json`.

## Detection signals

- `Makefile` (or `makefile`) **and** `Dockerfile` or `docker-compose.yml`
- Or `Dockerfile` + `index.html` / `scripts/` without Node or JVM manifests

## Force when ambiguous

```powershell
node scaffold-ai-context.mjs --repo C:\path\to\repo --profile static-make-docker
```

## Typical commands (filled from repo)

| Var | Example |
|-----|---------|
| `BUNDLE_CMD` | `make scripts/common.js` |
| `BUNDLE_CMD_ALT` | `java -jar lib/compiler.jar ...` |
| `BUILD_CMD` | `docker build -t apply-admin .` |
| `DOCKER_UP_CMD` | `docker-compose up -d` |
