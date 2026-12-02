---
name: change-feature
description: Change or fix something in a feature that already exists - a field, a rule, a screen, an endpoint, a label - and carry the change through everything that depends on it (validation, types, tests, migration, translations, docs, code map) in one go. Use for any bug fix or change request on existing behaviour ("change", "fix", "add a field", "ubah", "perbaiki", "tambah field").
---

<!-- Template. Replace {{...}}, add this project's traps at the bottom, delete this comment.
     Written by create-doc. The rules stay in AGENTS.md and the rule files; this is the order of work. -->

# Change a feature

One prompt from the owner ends with everything that depends on the change updated, not only
the line that was asked about.

## Steps

1. **Locate, do not search.** Find the feature in `docs/code-map.md` (entry point → logic →
   data → tests). Read those files and their tests. Read its flow in section 3 if it has one.
   Search only for what the map does not answer; then add what was missing to the map.
2. **Read the rule file for the area** (`AGENTS.md`, "Read next, by area").
3. **Test first.** A bug or a new rule: the failing test, then the fix. A refactor:
   characterization tests against the current code, passing, before touching it.
4. **Change it at the layer that owns it**: a rule in the domain, a workflow in the use case,
   a query in the data layer, binding and status codes at the entry point, presentation in the UI.
5. **Carry it through.** Go down the table "Changing something that exists: what else moves"
   in `AGENTS.md` for the kind of change, and do every line that applies, without waiting to
   be asked.
6. **Decisions that are the owner's** (a product rule, data that would be lost, anything
   irreversible): ask before doing them. Everything else: choose, and say what was chosen.
7. **Docs in the same change:** `docs/code-map.md` when a file was added, moved or renamed;
   `docs/prd.md` when what the product does changed; a decision record in `docs/decisions/`
   when a choice was made that someone will later ask "why" about.
8. **Finish** with the `finish` skill (`.claude/skills/finish/SKILL.md`).

## Traps this project has hit

- {{One line per trap, added each time a change went wrong. Empty at the start.}}
