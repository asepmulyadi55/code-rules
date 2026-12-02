---
name: new-module
description: Build a new module, page or feature area in this repository from nothing to done - tests first, each layer, migration, permissions, UI, translations, code map, docs. Use when the owner asks for a new module, feature area, screen, page or menu ("new module", "add a page", "buat modul baru", "tambah halaman", "tambah menu").
---

<!-- Template. Keep only the steps this stack has, name the real folders and the module to
     copy from, delete this comment. Written by create-doc. Rules stay in the rule files. -->

# New module

The order of work for a new module, so nothing is left for a second prompt.

Read first:

1. `docs/code-map.md`: the row of the closest existing module, then its files.
   {{`<module>` is the smallest complete example.}}
2. The rule file of each area the module touches ("Checklist for something new").

## Steps

1. **Ask only what is the owner's to decide**, in one question: who uses it, which roles get
   which actions, whose records a user may see, and anything irreversible. Pick the
   conventional option for everything else and say so.
2. **Tests first**, lowest layer that can see the rule (`AGENTS.md`, "How to change code").
   See them fail.
3. **Domain** (`{{path}}`): {{entities with behaviour, value objects; no framework}}.
4. **Application** (`{{path}}`): {{one use-case service, ports; registered in <place>}}.
5. **Data** (`{{path}}`): {{port implementations, mapping, the migration}}.
6. **Entry point** (`{{path}}`): {{thin handler, permission declared, record scope, input and output types}}.
7. **Permissions**: {{where a new permission is defined, granted to roles, and tested}}.
8. **UI** (`{{path}}`): {{page, route, menu entry, every string in every language; loading, empty and error states}}.
9. **Docs**: the module's row in `docs/code-map.md`; `docs/prd.md` (what it is, who uses it);
   a flow in the code map only when the path through the code is not visible from the file
   names; counts and commands in `AGENTS.md` when they moved.
10. **Finish** with the `finish` skill (`.claude/skills/finish/SKILL.md`).

## What catches a missed step

{{The structural tests of this project and what each one fails on (code map section 4).
What no test catches is reviewed line by line against the rule file's checklist.}}
