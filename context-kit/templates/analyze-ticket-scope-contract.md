# Scope contract block (include in analyze-ticket **Turn 2** prompts)

Copy this section into Turn 2 of `/analyze-ticket`. **Do not** emit this block in Turn 1. If the plan is wrong, stay on `/analyze-ticket` and overwrite the plan file.

---

## Work phase (detect first)

Classify the ticket:

| Phase | Signal |
|-------|--------|
| **A — Sustenance / prod** | Hotfix, regression, validation failure, “prod issue” |
| **B — Enhancement** | Jira story in existing module |
| **C — New / PRD** | Epic, new module, PRD attached, unclear AC |

State **Phase: A | B | C** and adjust plan depth (A = minimal surface).

---

## Scope contract (mandatory — omit none)

| Label | Items |
|-------|-------|
| **IN SCOPE** | … |
| **OUT OF SCOPE** | … |
| **LIMITED** | … (host-only, follow-up ticket, partial) |
| **IRRELEVANT** | … (mentioned but no work) |

---

## Assumptions

- `[INFERRED — CONFIRM]` …

---

## Conflicts (if any)

For each conflict between ticket text, user correction, or codebase:

| Source A | Source B | Recommendation |
|----------|----------|----------------|
| … | … | … |

If user correction contradicts code: **state both sides**; do not adopt silently.

---

## Readiness

- **Ready for `/generate-code`:** Yes | No
- **Blockers (P0):** …

Do not mark **Yes** while P0 scope conflicts remain open.
