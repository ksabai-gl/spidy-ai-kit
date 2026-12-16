# Folder Structure - Industry Standard Web App

The AI Kit now follows industry-standard folder organization for scalable web applications.

## 📁 Directory Layout

```
ai-kit/
├── src/                              # All source code
│   ├── dashboard/                    # Dashboard web server & UI
│   │   ├── server.mjs                # Express server, API routes
│   │   ├── extras.mjs                # Dashboard utilities
│   │   ├── rules.mjs                 # Rule management
│   │   ├── middleware/               # Express middleware (auth, logging, etc)
│   │   ├── routes/                   # API route handlers
│   │   ├── public/                   # Frontend static files (HTML, JS, CSS)
│   │   └── [...other-modules].mjs    # Dashboard feature modules
│   │
│   ├── cli/                          # Command-line interface
│   │   ├── commands/                 # CLI command definitions (*.md)
│   │   │   ├── check.md
│   │   │   ├── qa.md
│   │   │   └── [...]
│   │   ├── agents/                   # AI agent definitions (*.md)
│   │   │   ├── ui-tester.md
│   │   │   ├── api-tester.md
│   │   │   └── [...]
│   │   └── lib/                      # CLI utilities (not used in current structure)
│   │
│   ├── integrations/                 # Third-party integrations
│   │   ├── github.mjs                # GitHub API client
│   │   ├── oauth.mjs                 # OAuth2 authentication
│   │   ├── integrations.mjs          # Service status & configuration
│   │   └── [...other-integrations]   # Jira, Confluence, etc
│   │
│   ├── code-review/                  # Code review functionality
│   │   ├── scripts/                  # Review analysis scripts
│   │   │   ├── check-rule-drift.mjs
│   │   │   ├── report-paths.mjs
│   │   │   ├── rule-candidates.mjs
│   │   │   └── [...]
│   │   ├── lib/                      # Code review utilities
│   │   ├── tests/                    # Code review tests
│   │   └── [...]
│   │
│   └── common/                       # Shared utilities (used by all modules)
│       ├── lib/                      # Reusable libraries
│       │   ├── project.mjs           # Project configuration
│       │   ├── repo.mjs              # Repository utilities
│       │   ├── redact.mjs            # Credential redaction
│       │   ├── last-run.mjs          # Run history
│       │   └── [...]
│       └── utils/                    # Helper functions
│
├── docs/                             # Documentation
│   ├── QUICKSTART.md
│   ├── OAUTH-MULTI-ORG.md
│   ├── DEBRANDING.md
│   ├── PERSONALIZED-DASHBOARD.md
│   └── [...]
│
├── tests/                            # Integration & e2e tests
│   ├── dashboard.test.mjs
│   ├── project-config.test.mjs
│   └── [...]
│
├── templates/                        # Configuration templates
│   ├── project.example.json
│   ├── copilot-instructions.md
│   └── [...]
│
├── scripts/                          # Build & setup scripts (top level)
│   ├── validate-kit.mjs              # Validation script
│   ├── run-doctor.mjs                # Diagnostic script
│   ├── run-evals.mjs                 # Evaluation runner
│   ├── setup-integrations.mjs        # Setup wizard
│   └── [...]
│
├── hooks/                            # Git hooks & guardrails
│   ├── guardrails.mjs
│   └── guardrails.default.json
│
├── rules/                            # Review rules (content files)
│   ├── generic.md                    # Generic/default rules
│   └── [org-specific-rules]
│
├── evals/                            # Evaluation cases
│   ├── golden/                       # Golden test cases
│   └── [...]
│
├── .github/                          # GitHub workflows & config
│   └── workflows/
│
├── package.json                      # Dependencies & npm scripts
├── install.mjs                       # Main installation script
└── README.md                         # Project documentation
```

## 🎯 Naming Conventions

- **`src/`** - All source code, organized by feature/domain
- **`common/`** - Shared utilities used across modules
- **`lib/`** - Reusable libraries (functions, classes, utilities)
- **`scripts/`** - Standalone scripts (not in src/)
- **`tests/`** - Test files (mirror src/ structure conceptually)
- **`*.mjs`** - ES modules (all source is ESM)
- **`*.md`** - Markdown documentation & command/agent definitions

## 📦 Module Organization

Each major feature is self-contained with:

- Core functionality files
- `lib/` subdirectory for internal utilities
- `tests/` subdirectory for unit tests (when applicable)

Example: `src/code-review/`

```
code-review/
├── scripts/          # Main script implementations
├── lib/              # Internal utilities for code-review
├── tests/            # Code-review specific tests
└── [...features]     # Feature-specific modules
```

## 🔄 Import Paths

After reorganization, imports follow the new structure:

**Before:**

```javascript
import { project } from '../scripts/lib/project.mjs';
import { oauth } from '../dashboard/oauth.mjs';
```

**After:**

```javascript
import { project } from '../common/lib/project.mjs';
import { oauth } from '../integrations/oauth.mjs';
```

**From tests:**

```javascript
import { createServer } from '../src/dashboard/server.mjs';
import { project } from '../src/common/lib/project.mjs';
```

## ✅ Benefits

1. **Clear separation of concerns** - Each module has a specific purpose
2. **Scalability** - Easy to add new features without cluttering root
3. **Consistency** - Follows industry standards (similar to Create React App, Next.js)
4. **Discoverability** - Easier for new contributors to find code
5. **Testing** - Tests organized near what they test
6. **Reusability** - `common/` makes it obvious what's shared

## 🚀 Running the App

After restructuring, all npm scripts work as before:

```bash
npm run validate      # Validate structure and content
npm run dashboard    # Start the dashboard (now runs src/dashboard/server.mjs)
npm run doctor       # Run diagnostics
npm test             # Run all tests
```

---

**Last reorganized:** 2026-12-11
**Standard:** Industry-standard web app structure
