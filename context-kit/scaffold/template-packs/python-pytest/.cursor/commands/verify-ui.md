# Verify UI — {{REPO_NAME}}

**N/A in this repo.** This is a **{{REPO_TYPE}}** with no UI layer — there is nothing to render here.

**Do not:**

- start a dev server, browser automation, or Storybook in this repo
- treat a notebook run or job output check as a "UI" check — that is `/generate-integration-tests`

UI verification belongs to the **SPA / host application** that consumes this job's output, if any. If the
ticket needs a live UI check, say which repo owns it and stop.

**Before you answer N/A:** cite evidence — `{{MANIFEST_FILE}}` has no dev/build/storybook script and no UI
framework dependency.
