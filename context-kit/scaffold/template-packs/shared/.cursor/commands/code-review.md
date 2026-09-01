# Code review — {{REPO_NAME}}

Follow **{{REFERENCE_REPO}}** + [validation-gate.md](../../docs/testing/validation-gate.md).

**Separate from `/quality-gate`.** Do **not** run lint/test/build here. If `/quality-gate` has not run this session, tell the user to run it first and **stop**. If the last gate **failed**: **stop**, unless the user **explicitly** waived (“continue anyway” / “proceed with failures”). A later `/code-review` is **not** a waive. Record waived failures in the review.

Check tests use **{{TEST_IMPORT}}** and Test scope is covered.

Findings in chat only: a **table** (`file:line` | issue | severity). No essay. **Do not** edit to “fix” findings unless the user approved after this review (then `/generate-code` or `/address-review`).

**Before you act:** [docs/command-rules.md](../../docs/command-rules.md) — do not invent missing tests/tools; do not mark N/A without evidence; do not recommend extra commands unless they apply.
