---
name: i18n-extraction
description: >
  Extract hard-coded user-facing strings in {{REPO_NAME}} into this repo's i18n system (`react-i18next` or
  equivalent) and replace them with `t()` calls. Use when internationalizing a component, adding a new
  UI string, or the user mentions i18n/translation/localization. Skip when this repo has no i18n
  dependency, or the string is not user-facing (log message, internal error, test fixture).
metadata:
  version: 1.0.0
---

# i18n extraction — {{REPO_NAME}}

## 1. Scope

Default to changed files only (`git diff --name-only` / `git status`), unless the user names a specific
file or component.

## 2. Find this repo's actual i18n setup — do not guess

- Which library: `react-i18next` (or whatever `{{MANIFEST_FILE}}` declares).
- Where translation files live (e.g. `src/locales/<lang>/<namespace>.json`, or a separate translations
  package/repo). Search for an existing namespace file before assuming a path.
- The existing `useTranslation('<namespace>')` pattern already used elsewhere in this repo — reuse the
  same namespace convention, do not invent a new one per component.

If no i18n dependency or pattern exists in this repo, say so and stop — do not add a new i18n library
without the user asking for that.

## 3. Detect hard-coded strings

User-facing JSX text, `alt`, `placeholder`, `aria-label`, `title` attributes. Exclude: `console.*` calls,
comments, non-UI internal strings, test files, story args used only in Storybook controls.

## 4. Generate keys

Dot-separated, kebab-case, scoped to the component/page: `page.element-description` (e.g.
`candidate-list.empty-state-message`). Do not reuse an existing key for a different string.

## 5. Apply the change

1. Add `import { useTranslation } from 'react-i18next'` (or this repo's existing import) if not present.
2. Add `const { t } = useTranslation(['<namespace>']);` inside the component.
3. Replace the literal with `t('key')`.
4. Add the key + English source string to this repo's actual translation file (the one found in step 2) —
   do not create a new translation file location.

## Preview — stopping until you say yes

Before editing files, list: strings found (with source location), proposed keys, and the translation file
that will be updated. Apply only after **yes**.

## Do NOT

- Invent a translation-file path or namespace this repo doesn't already use.
- Extract strings in test files, Storybook args, or non-UI internal messages.
- Change a string's wording while extracting it — extraction only, wording changes are a separate ask.
