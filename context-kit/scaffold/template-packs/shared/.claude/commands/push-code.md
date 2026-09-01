# Push code — {{REPO_NAME}}

**Follow** [`.cursor/commands/push-code.md`](../../.cursor/commands/push-code.md).

Analyze every file in the commits **before** the hard gate. Print **Will push** vs **Will ignore**. Do not push unasked `.md`, kit/context, reports, coverage, or secrets. Push only “Will push” after **yes**. No merge of `{{PR_BASE}}`. No PR create.
