---
applyTo: "src/components/**/*,src/routes/**/*,src/stories/**/*"
description: i18n extraction guidance — replace hard-coded UI strings with t() calls using this repo's real i18n setup.
---

Follow `.claude/skills/i18n-extraction/SKILL.md` (source of truth). Before adding or editing user-facing
text, check whether this repo has an i18n dependency; if so, use its existing namespace/translation-file
pattern instead of a hard-coded string. Preview keys + target file → apply after approval.
