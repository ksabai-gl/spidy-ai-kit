# Verify UI — {{REPO_NAME}}

**N/A in this repo.** This is a **{{REPO_TYPE}}** with no UI layer — there is nothing to render here.

**Do not:**

- start a dev server, browser automation, or Storybook in this repo
- treat an API response check as a "UI" check — that is `/generate-integration-tests`

UI verification belongs to the **SPA / host application** that renders the journey. If the ticket needs a
live UI check, say which repo owns it and stop — if that repo is open in the workspace, point the user
there; if not, ask for the folder to be added.

**Before you answer N/A:** cite evidence — `{{MANIFEST_FILE}}` has no dev/build/storybook script and no UI
framework dependency. Do not answer N/A without checking.
