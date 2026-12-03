---
name: sync-pack
description: Bring a project up to the installed version of the code-rules pack after the pack was updated - replace the managed files (engineering baseline, scan scripts, git hooks), apply template changes to the project's own documents and skills as targeted edits, and record the new version. Use after `npx skills update`, when the finish skill reports a newer pack, or when asked to "sync the pack", "update the baseline", "apply the latest standard", "sync pack", "update standar project".
---

# Sync a project with the pack

Updating the installed skills (`npx skills update -g`) changes what the *next* project gets.
Projects that were set up earlier keep their copies until this skill runs in each of them.

Two kinds of file, two ways of updating (see `kind` in `.agents/pack.json`):

- **managed** (baseline, scripts, hooks): identical in every project, replaced as a whole.
- **owned** (`AGENTS.md`, docs, rule files, the project's skills, CI, config): never
  replaced. A template change is applied as a small edit that fits what the project wrote.

## Where the new files come from

The sibling skills of this one: `../create-doc/` (templates, including the baseline) and
`../setup-gates/` (scripts, hooks, CI). Resolve them from this skill's own folder; when it is
a symlink, also look next to its real location. If a sibling is missing, the pack was
installed in part: ask the owner to run `npx skills add <owner>/<repo>` for the whole pack,
and stop. Never fetch the files from anywhere else.

## Rules for this skill

- Do not commit, push or change git state. The owner reviews the diff.
- Never overwrite a file that was edited in the project without showing the difference and asking.
- Only what the changelog lists. This is not the moment to rewrite documents: for stale
  content use `update-doc`.

## Steps

1. **Compare versions.** `version` in the project's `.agents/pack.json` against `VERSION`
   in this skill's folder. Equal: say so and stop. No manifest: the project was never set
   up, use `create-doc`. Project newer than the pack: the installed pack is old, run
   `npx skills update` first.

2. **Read [`CHANGELOG.md`](CHANGELOG.md)** from the project's version (exclusive) to the
   pack's (inclusive). Each entry says what changed and what a project must do. Tell the
   owner the list before changing anything.

3. **Managed files.** For each `managed` row of the manifest, and each managed file the
   pack has that the manifest lacks:

   | State | Do |
   |---|---|
   | `git hash-object <path>` equals the manifest's `hash` (untouched since the pack wrote it) | replace with the pack's file |
   | hash differs (edited in the project) | show the diff against the pack's new file; ask: take the pack's version and move the local change to where it belongs (`AGENTS.md`, `.secretscan.json`, `.scan.json`), or keep the local file and mark the row `"detached": true` with the reason |
   | new in the pack | add it, if its condition holds (`create-doc`'s `references/doc-set.md`, or `setup-gates` was installed here) |
   | removed from the pack | ask before deleting |

   Record the new `hash` of every file written.

4. **Owned files.** For each changelog entry under "Projects must": find the place in the
   project's file and make that edit, in the project's own wording and with its real
   commands. Where the project deliberately differs ("Adaptations" in `AGENTS.md`), leave
   it and say so. A template section the project deleted as not applicable stays deleted
   unless the entry says the rule now applies to everyone.

5. **New rules need a decision.** A baseline section that is new or stricter: decide, as
   `create-doc` does, whether it applies here as written, in another shape, or not at all,
   and add the row to "Adaptations of the baseline". If it requires code changes (a new
   test, a new check), list them as open work; do not start refactoring inside a sync.

6. **Run the gates that changed**: `node scripts/check-secrets.mjs --all`,
   `node scripts/check-docs.mjs`, and `node scripts/scan.mjs` when the scan script or its
   config changed. A new finding from a stricter rule is reported, not suppressed.

7. **Update the manifest**: `version`, `updated`, hashes, new rows.

8. **Report**, in the owner's language: version from → to, files replaced, edits made to
   owned files, what was left alone and why, work the new version asks for that is still
   open, and the result of each gate.
