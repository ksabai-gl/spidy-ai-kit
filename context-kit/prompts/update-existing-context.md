# Update prompt — existing AI context

Use when conventions change, context drifted, or a new feature area needs Copilot instructions.
Paste into Cursor with the **repo root** as workspace.

---

## Prompt (copy from here)

Update AI context files in this repo to reflect the following change(s):

```
<PASTE: what changed — e.g. new test helper, new src/features/filters folder, renamed i18n namespace, new yarn script gen:types>
```

### Rules

1. **Read current** `AGENTS.md`, `.github/copilot-instructions.md`, and relevant `src/**/AGENTS.md` first.
2. **Update `AGENTS.md` first** (canonical), then reconcile:
   - `.github/copilot-instructions.md`
   - `.github/instructions/<area>.instructions.md` (create if new area)
   - `.cursor/commands/analyze-ticket.md` (add new paths/components to focus list if needed)
   - `.github/prompts/analyze-ticket.prompt.md`
3. **Minimal diff** — only files affected by this change.
4. **Do not** run full bulk agent-skills generator or add skills unless I explicitly ask.
5. Output a short **changelog** table: File | Change.

### If the change is a new public component or API module

Also update:

- `docs/common-tasks.md` if the how-to steps change
- analyze-ticket focus list with the new component/module name

### Verification

- Confirm `/analyze-ticket` would mention the new area
- No contradictions between root AGENTS and Copilot mirrors

Plan first if the change touches more than 5 files; otherwise implement and show diff summary.

---

## Examples of good change descriptions

**Good:** “Tests must import `renderHook` from `'test-utils'` — document in AGENTS and test-utils.instructions.md”

**Good:** “New folder `src/features/bulk-actions/` — add AGENTS.md and copilot instruction; public export BulkActionsBar”

**Bad:** “Update AI stuff” (too vague)

---

## After update

- [ ] Notify team in Slack/PR description
- [ ] If convention is team-wide, note in guild channel
