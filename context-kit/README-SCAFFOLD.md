# AI Context Kit — scaffold

Central repo: **`ai-kit`**. Clone once; run against any project.

```powershell
git clone <your-org>/ai-kit.git
cd ai-kit\context-kit\scaffold

# First time
node scaffold-ai-context.mjs --repo C:\path\to\any-repo --apply

# Refresh commands (keeps AGENTS.md)
node scaffold-ai-context.mjs --repo C:\ICIMS\job-dc --apply --force --confirm-overwrite
node scaffold-ai-context.mjs --repo C:\ICIMS\application-spa --apply --force --confirm-overwrite
```

See [scaffold/README.md](./scaffold/README.md).

Org-specific reference (optional): [examples/icims/README.md](../examples/icims/README.md).
