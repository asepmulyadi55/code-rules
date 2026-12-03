# The document set

Every project gets a decision on every row: **created** or **skipped with a reason**. Nothing
is left out silently; the decision is recorded in `.agents/pack.json`.

## Kinds

- **managed**: copied unchanged from the pack and never edited in the project. `sync-pack`
  replaces it when the pack moves on. Project specifics go in `AGENTS.md`.
- **owned**: written for this project from a template. Never overwritten by the pack;
  `update-doc` keeps it true, `sync-pack` applies template changes as targeted edits.

## Rows

| Project path | Kind | Template | Create when | Otherwise |
|---|---|---|---|---|
| `AGENTS.md` | owned | `templates/AGENTS.md` | always | — |
| `.agents/rules/baseline.md` | managed | `templates/rules/baseline.md` | always | — |
| `.agents/rules/<area>.md` | owned | `templates/rules/area.md` | one per area the project has (backend, frontend, database, mobile, infrastructure) and that has project-specific conventions | a small project folds them into `AGENTS.md` |
| `.claude/CLAUDE.md` | owned | `templates/claude/CLAUDE.md` | always (two import lines; other agents read `AGENTS.md` natively) | a root `CLAUDE.md` already exists: add the two imports to it, adjusting the paths |
| `README.md` | owned | — | missing: a short human-facing one that links to `AGENTS.md` | exists: leave it, add the link |
| `docs/prd.md` | owned | `templates/docs/prd.md` | the project is a product with users | a library, script or tool: the README covers it |
| `docs/architecture.md` | owned | `templates/docs/architecture.md` | more than one module, process or data store | small: an "Architecture rules" section in `AGENTS.md` is enough |
| `docs/code-map.md` | owned | `templates/docs/code-map.md` | always | fewer than about fifteen source files: a short list in `AGENTS.md` |
| `docs/local-development.md` | owned | `templates/docs/local-development.md` | getting it running takes more than the four steps `AGENTS.md` holds | the `AGENTS.md` section is enough |
| `docs/deployment.md` | owned | `templates/docs/deployment.md` | it is deployed or released anywhere | not deployed yet: skipped, revisited by `update-doc` |
| `docs/decisions/` | owned | `templates/docs/decisions/0000-template.md` | always: the template, plus one record per real decision already made (stack, hosting, auth) | — |
| `.claude/skills/finish/SKILL.md` | owned | `templates/skills/finish/SKILL.template.md` | always | — |
| `.claude/skills/change-feature/SKILL.md` | owned | `templates/skills/change-feature/SKILL.template.md` | always | — |
| `.claude/skills/new-module/SKILL.md` | owned | `templates/skills/new-module/SKILL.template.md` | features repeat a shape (module, page, resource) | no repeating shape (a script, a one-screen tool) |
| `.agents/pack.json` | manifest | below | always | — |

`setup-gates` adds its own rows (scripts, hooks, CI); see that skill.

## Baseline sections and when they apply

Go through every section of `baseline.md`; for each one that does not apply as written, add a
row to "Adaptations of the baseline" in `AGENTS.md`.

| Section | Has no meaning when |
|---|---|
| 2 Design (layers) | never skipped; a small project adapts the shape (folders, not projects) |
| 3 Test first | never skipped |
| 4 Security: secrets, dependencies, scanning | never skipped |
| 4 Security: sensitive data | the project stores no data about people (still say so) |
| 4 Security: authentication and authorization | there are no users and no network entry point |
| 4 Security: infrastructure | nothing is deployed (a library, a local script) |
| 5 Data and migrations | there is no database or persistent store |
| 6 Errors, logging and operations | never skipped; the operations half only applies to a running service |
| 7 Performance | never skipped; paging and N+1 only apply with a data store |
| 8 Frontend | there is no UI |
| 9 Git workflow | never skipped |

## Manifest: `.agents/pack.json`

```json
{
  "pack": "code-rules",
  "version": "<contents of this skill's VERSION file>",
  "updated": "<YYYY-MM-DD>",
  "stack": {
    "languages": ["typescript"],
    "frameworks": ["next.js 16"],
    "database": "postgresql",
    "ci": "github-actions",
    "areas": ["backend", "frontend", "database"]
  },
  "files": [
    { "path": ".agents/rules/baseline.md", "kind": "managed", "status": "created", "hash": "<git hash-object of the file>" },
    { "path": "AGENTS.md", "kind": "owned", "status": "created" },
    { "path": "docs/deployment.md", "kind": "owned", "status": "skipped", "reason": "Not deployed yet." }
  ]
}
```

- `hash` (managed files only): the output of `git hash-object <path>`, taken right after
  copying. `sync-pack` uses it to tell "unchanged since the pack wrote it" from "edited here".
- `status`: `created` or `skipped`. A skipped row always has a `reason` a newcomer would accept.
- Edit the manifest as text; keep one file per line so a diff stays readable.
