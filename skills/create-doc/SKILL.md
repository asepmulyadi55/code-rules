---
name: create-doc
description: Set up the standard documentation and rule set for a project - AGENTS.md, the engineering baseline (design, tests, security, sensitive data, git workflow), rule files per area, PRD, architecture, code map, decision records, and the project's own finish / change-feature / new-module skills - from a conversation, a requirement description, or existing code. Use when starting a project, adopting the standard in an existing repository, or when asked to "create the docs", "set up project docs", "init docs", "buat doc", "buat dokumentasi project".
---

# Create the project's documents

Gives a repository the same foundation every time, so no project is missing a document the
others have. Every document in the set gets a decision: created, or skipped with a reason.

- The set, and when each document applies: [`references/doc-set.md`](references/doc-set.md)
- Reading the stack and fitting the rules to it: [`references/stack-notes.md`](references/stack-notes.md)
- Templates: `templates/`. Pack version: `VERSION`.

All paths in this file are relative to this skill's folder unless they start at the project root.

## Rules for this skill

- **Facts only.** A document states what the code does or what the owner said. Anything
  else is `TODO(owner): <question>`, and every TODO is listed in the final report.
- **Never overwrite.** An existing document is read and kept. Merge what is missing into
  it, or ask when the two disagree.
- **Only what applies.** Not every rule fits every language or framework. Keep the intent,
  adapt the shape, skip what has no meaning here, and write each adaptation down
  (`AGENTS.md`, "Adaptations of the baseline"). A rule that is merely inconvenient is not skipped.
- **No secrets, ever.** No real key, host, password or personal data in any document; name
  the setting, not its value.
- Do not commit, push or change git state. Do not start the app or run a migration to learn
  something: local config may point at production.

## Steps

1. **See what is there.** If `.agents/pack.json` exists, this project already has the set:
   stop and use `update-doc` (documents out of date) or `sync-pack` (the pack moved on).
   Otherwise list the existing docs, rule files and agent config (`AGENTS.md`, `CLAUDE.md`,
   `README.md`, `docs/`, `.cursor/rules`, `.github/`).

2. **Gather the facts**, from whichever source exists:
   - *Existing code:* detect the stack and read the project as `references/stack-notes.md`
     describes. Run the build and test commands once to prove the ones you will document
     (never a command that starts the app, writes data or reaches a server).
   - *A conversation or requirement text:* extract purpose, users, features, rules,
     non-goals and constraints. Decisions already made become decision records.
   - *Neither is enough:* ask the questions under "What only the owner knows" in
     `references/stack-notes.md`, in one message. Do not ask what the code answers.

3. **Decide the set.** Go down `references/doc-set.md` row by row: create or skip, with the
   reason. Then go down its "Baseline sections" table the same way. Tell the owner the plan
   in a short table. Continue without waiting unless a row is the owner's decision.

4. **Copy the managed file.** `templates/rules/baseline.md` → `.agents/rules/baseline.md`,
   byte for byte. Do not adapt it; adaptations go in `AGENTS.md`.

5. **Write `AGENTS.md`** from `templates/AGENTS.md`. The parts that matter most:
   - *Commands:* each one run and seen to work, or marked "not verified".
   - *Adaptations of the baseline:* one row per rule that has a different shape or is skipped.
   - *What else moves:* fill each row from the real structure (which files a field touches
     here, which tests, which translations). This table is what makes a later change complete.
   - *Sensitive data:* every field that identifies a person or grants access, where it is
     stored and how it is protected. None: say so in one line.
   - *Things that look safe and are not:* traps found while reading; may start empty.

6. **Write the rule files** `.agents/rules/<area>.md` from `templates/rules/area.md`, one per
   area that has conventions of its own. Take the conventions from the code as it is, with a
   real file as each example. Where the code has no convention yet, propose the usual one
   for the stack and mark it as new.

7. **Write the docs** that step 3 decided on, from `templates/docs/`. `prd.md` in the
   owner's words; `architecture.md` describing today's code; one decision record per real
   decision already taken, numbered from `0001`.

8. **Write the code map** (`docs/code-map.md`). Every path real. One row per module with
   its entry point, logic, data access and tests; one row per screen when there is a UI.
   Add a flow only when the path through the code is not visible from the file names.
   When the structure is regular (one folder per module, routes declared in one place),
   offer to write a small generator script with a `--check` mode wired into the test
   command, so the map cannot go stale; without one, `scripts/check-docs.mjs` from
   `setup-gates` still catches paths that no longer exist.

9. **Write the project skills** into `.claude/skills/` from `templates/skills/`: `finish`
   and `change-feature` always, `new-module` when features repeat a shape. Save each as
   `SKILL.md` (the templates are named `SKILL.template.md` only so the pack does not load
   them as skills). Fill in the real commands, folders and the module to copy from. They
   live in the project because their commands are the project's, and so that they are
   committed and reach every clone and every agent.

10. **Wire the agents.** `.claude/CLAUDE.md` from `templates/claude/CLAUDE.md`. If a root
    `CLAUDE.md` or another agent's rule file already exists, add the two imports or a
    pointer to `AGENTS.md` instead of replacing it. Add the "Read next" links to the README.

11. **Write the manifest** `.agents/pack.json` as `references/doc-set.md` describes: pack
    version from `VERSION`, the detected stack, every row of the set with its status, and
    `git hash-object` of each managed file.

12. **Report**, in the owner's language: what was created, what was skipped and why, every
    `TODO(owner)`, which commands were verified and which were not. Then offer the next
    step: `setup-gates`, which installs the secret-scan hooks, the security scan and CI.
    The docs name those scripts; until `setup-gates` has run, say that they are not there yet.
