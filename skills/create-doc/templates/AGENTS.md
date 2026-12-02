<!-- Template. Replace every {{...}} with facts read from the code or given by the owner.
     Delete a section that does not apply and record why under "Adaptations".
     Delete these comments. Unknown and not readable from the code: write TODO(owner): <question>. -->

# AGENTS.md — start here

Base knowledge for anyone working in this repository: AI coding agents and developers on a
fresh machine. Read this first, then [`.agents/rules/baseline.md`](.agents/rules/baseline.md)
(the fundamentals, the same in every project), then the rule file for the area you are
touching (bottom of this page).

## What this is

{{One paragraph: what the product is, who uses it, what it is made of.}}

| Part | Code | Runs as |
|---|---|---|
| {{API}} | `{{path/}}` | {{service, port}} |

Stack: {{languages, frameworks and versions, database, hosting}}.

## New machine: from clone to running

1. Install {{runtimes with versions}}.
2. {{install command}} (also enables the git hooks: `node scripts/install-hooks.mjs`).
3. Config is not in git. Create it from the committed templates ({{`.env.example`, ...}}).
   Real values come from the project owner, never from chat or git.
4. Run: {{command}}.

Details: [`docs/local-development.md`](docs/local-development.md).

> {{Keep this warning only if true: "Local config points at the production database. A local
> write, migration or seed is a production change. Read-only checks only, unless the owner
> asked." If local is isolated, say so in one line instead: it lifts the baseline's default.}}

## Commands

```bash
{{build command}}            # {{what it covers}}
{{test command}}             # {{what it covers; needs a database? a network?}}
{{lint / format / typecheck}}
{{dependency audit}}         # HIGH/CRITICAL fail
node scripts/check-secrets.mjs --all   # scan every tracked file for credentials
node scripts/check-docs.mjs            # every path the docs mention still exists
node scripts/scan.mjs                  # Semgrep (SAST) + Trivy (deps, config, secrets); needs Docker
```

CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) runs all of these on every pull
request and every push to `{{main}}`; the scan runs again weekly.

## Architecture rules

{{How the baseline's layers look in this project: folder or project per layer, where a rule
goes, where a query goes, how errors become responses. One table, real names. Link to
docs/architecture.md for the full picture.}}

## Adaptations of the baseline

| Baseline rule | Here | Why |
|---|---|---|
| {{e.g. Separate layers}} | {{Folders in one project}} | {{Small app, one deployable}} |
| {{e.g. §5 Data and migrations}} | Skipped | {{No database}} |

## How to change code: test first

| Test | Where | Uses |
|---|---|---|
| {{Domain rule}} | `{{tests/domain/}}` | {{plain objects, no mocks}} |
| {{Use case}} | `{{...}}` | {{ports mocked}} |
| {{Entry-point contract}} | `{{...}}` | {{real wiring, in-memory database}} |

Before saying "done": the [`finish`](.claude/skills/finish/SKILL.md) skill.

## Find the code, then carry the change through

**Start at [`docs/code-map.md`](docs/code-map.md), not at a search.**

### Changing something that exists: what else moves

One request ends with all of this done, without a second prompt.

| Changed | Also check and update |
|---|---|
| A field (added, renamed, removed) | {{entity and migration; input type and validation; read model; the screens that show it; translations; import/export; tests at each layer}} |
| A business rule | {{the domain test first; the use case; the message the user sees; `docs/prd.md` when it changes what the product does}} |
| An endpoint or command (name, input, output) | {{its permission; every caller the code map lists; the contract tests}} |
| A file added, moved or renamed | `docs/code-map.md`, then `node scripts/check-docs.mjs` |
| A dependency added or raised | the audit command; the lockfile in the same commit |
| Behaviour, a command, a path or a count a document states | that document, in the same change |
| {{project-specific row}} | {{...}} |

### Skills

| Skill | Use it for |
|---|---|
| [`change-feature`](.claude/skills/change-feature/SKILL.md) | A fix or change to something that exists, carried through everything that depends on it |
| [`new-module`](.claude/skills/new-module/SKILL.md) | A new module, page or feature area, from the first test to the docs |
| [`finish`](.claude/skills/finish/SKILL.md) | The checks before "done", the report, and a commit when the owner asked for one |

Any agent or developer can read a `SKILL.md` as plain instructions.

## Security specifics

- Secret files of this project (gitignored, blocked by the hook): {{`.env`, ...}}.
- {{How sign-in works, in two sentences, and where permissions are enforced.}}

### Sensitive data

| Data | Where it is stored | Protection | Who may read it |
|---|---|---|---|
| {{e.g. national ID}} | {{table.column}} | {{encrypted at rest, never in lists or logs}} | {{role}} |

## Things that look safe and are not

- {{A trap this project has, and what happens. Add one each time something bites.}}

## Read next, by area

| Touching | Read |
|---|---|
| Anything | [`.agents/rules/baseline.md`](.agents/rules/baseline.md) |
| Where a feature lives | [`docs/code-map.md`](docs/code-map.md) |
| What the product does and does not do | [`docs/prd.md`](docs/prd.md) |
| {{`*.ext` of the backend}} | [`.agents/rules/backend.md`](.agents/rules/backend.md) |
| How the system fits together | [`docs/architecture.md`](docs/architecture.md) |
| Running locally | [`docs/local-development.md`](docs/local-development.md) |
| Releases and the server | [`docs/deployment.md`](docs/deployment.md) |
| Why things are the way they are | [`docs/decisions/`](docs/decisions/) |

## Known open items

- {{Runtime end-of-support dates, accepted findings with their review date, TODO(owner) questions.}}
