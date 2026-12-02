---
name: update-doc
description: Bring a project's documents back in line with its code - AGENTS.md commands and counts, rule files, PRD, architecture, code map, decision records, the project's own skills - after a feature, a refactor, a dependency or deployment change, or as a full audit. Use after changing code when the docs were not updated, before a release, on a machine or session new to the project, or when asked to "update the docs", "sync docs", "check the docs", "update doc", "cek dokumentasi".
---

# Update the project's documents

A document that is wrong costs more than one that is missing: the next agent believes it.
This skill finds what the code has moved away from and corrects exactly that.

Needs the document set from `create-doc` (`.agents/pack.json`). Without it, use `create-doc`.

## Rules for this skill

- **Targeted edits.** Change the sentence, row or count that is wrong. Never regenerate a
  document: hand-written context would be lost.
- **The code is the truth for how; the owner is the truth for what.** When the code and
  `docs/prd.md` disagree about what the product should do, ask which one is right.
- Facts only; an unknown is `TODO(owner): <question>`. No secret or real host in any document.
- Do not commit, push or change git state. Do not start the app or run a migration.

## Scope

| Asked | Check |
|---|---|
| After a change (the default) | what changed: the current diff (`git status`, `git diff`, and the commits of this branch against the main branch), or the change just made in this conversation |
| "everything", "audit", a release, a first session on the project | every document in the manifest, against the code |

## Steps

1. **Read** `.agents/pack.json`, `AGENTS.md` and `docs/code-map.md`. Work out the scope.

2. **Map each change to the documents it touches.** Go down "Changing something that
   exists: what else moves" in `AGENTS.md`, then this list:

   | Changed in the code | Document to check |
   |---|---|
   | A file added, moved, renamed or deleted | `docs/code-map.md` (rows, flows, guards); links anywhere |
   | A module, page, route or command added | code map row; `docs/prd.md` scope table; the menu of commands in `AGENTS.md` |
   | A business rule | `docs/prd.md` (the feature's rules); the flow in the code map |
   | A build, test, lint or run command; a test count | `AGENTS.md` "Commands"; the `finish` skill; `docs/local-development.md` |
   | A dependency, runtime or framework version | `AGENTS.md` stack line; `docs/local-development.md` requirements; `stack` in the manifest |
   | A setting or secret name | the committed template (`.env.example`); `docs/deployment.md`; `docs/local-development.md` |
   | A table, a field, a migration | `docs/architecture.md` data section; "Sensitive data" in `AGENTS.md` when it is personal or grants access |
   | Sign-in, permissions, record scope | `docs/architecture.md`; "Security specifics" in `AGENTS.md` |
   | A layer, folder convention or pattern | the rule file of that area; "Architecture rules" and "Adaptations" in `AGENTS.md` |
   | Hosting, release or rollback steps, CI | `docs/deployment.md`; the CI line in `AGENTS.md` |
   | A choice someone will ask "why" about | a new record in `docs/decisions/`; a superseded one is marked, not deleted |
   | Something went wrong in a way a rule would have prevented | "Things that look safe and are not" in `AGENTS.md`; "Traps" in the skill that was used |

3. **Verify, do not assume.** For each document in scope: every path it names exists
   (`node scripts/check-docs.mjs` when present, otherwise check by hand); every command it
   states still runs (run the safe ones: build, test, lint); every count matches a fresh run;
   every name it uses (module, role, setting) still exists in the code.

4. **Refresh the code map.** Run its generator when the project has one. Otherwise compare
   the module and screen tables with the source folders: add the missing, remove the gone,
   fix the moved. Keep it an index.

5. **Revisit the skipped rows** of the manifest. A reason that no longer holds ("Not deployed
   yet", "No database") means the document is now due: create it from the `create-doc`
   template, or tell the owner that `create-doc`'s templates are needed if that skill is not
   installed. Update `status`, and `stack` when it changed.

6. **Check the project's own skills** (`.claude/skills/*/SKILL.md`): commands, folders and
   the module they tell the reader to copy are still right.

7. **Report**, in the owner's language: each document changed and what was wrong in it;
   what was checked and found correct; what could not be verified; every open
   `TODO(owner)`. If nothing was stale, say so in one line.
