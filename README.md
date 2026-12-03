# code-rules

Agent skills that give every project the same foundation: the documents an AI coding agent
(and a developer on a new machine) needs to work well, the engineering rules the code
follows, and the automatic checks that keep both true.

The problem it solves: every new project starts with the same prompts ("write the PRD, the
architecture doc, the rules, set up CI..."), and each time something different gets
forgotten. Later the code changes and the docs do not. These skills make the set complete
the first time and keep it current.

## Install

```bash
npx skills add asepmulyadi55/code-rules -g
```

`-g` installs for every project on the machine; leave it out to install into one project.
Works with any agent the [`skills`](https://github.com/vercel-labs/skills) CLI supports
(Claude Code, Codex, Cursor, and others). Install the whole pack: `sync-pack` reads files
from the other skills.

## Skills

| Skill | When | What it does |
|---|---|---|
| [`create-doc`](skills/create-doc/SKILL.md) | Starting a project, or adopting the standard in an existing one | Writes `AGENTS.md`, the engineering baseline, rule files per area, PRD, architecture, code map, decision records and the project's own workflow skills, from a conversation, a requirement text or the existing code |
| [`setup-gates`](skills/setup-gates/SKILL.md) | Right after `create-doc` | Installs secret-scan git hooks, a Semgrep + Trivy scan, a stale-docs check, dependency audit, and a GitHub Actions workflow for every pull request, every push to main, and weekly |
| [`update-doc`](skills/update-doc/SKILL.md) | After code changed and the docs did not; before a release | Finds what the code moved away from and corrects exactly that |
| [`sync-pack`](skills/sync-pack/SKILL.md) | After updating this pack | Brings an existing project up to the new version |

Skills are not run automatically. Ask the agent for one by name, or describe the task and
let it match.

## What a project ends up with

```
AGENTS.md                      start here: what it is, commands, project rules, what else moves when something changes
.agents/rules/baseline.md      the fundamentals, identical in every project
.agents/rules/<area>.md        project conventions per area (backend, frontend, database, ...)
.agents/pack.json              which documents exist, which were skipped and why, pack version
.claude/CLAUDE.md              two import lines, so Claude Code always loads the two files above
.claude/skills/finish/         the checks before "done", with this project's real commands
.claude/skills/change-feature/ a change carried through everything that depends on it
.claude/skills/new-module/     a new module from the first test to the docs
docs/prd.md                    what the product does, for whom, and what it does not do
docs/architecture.md           how the system fits together
docs/code-map.md               where each feature lives, so an agent reads four files instead of searching forty
docs/local-development.md      from clone to running
docs/deployment.md             release, rollback, server
docs/decisions/                why things are the way they are
scripts/check-secrets.mjs      blocks credentials at commit and push
scripts/check-docs.mjs         fails when a doc names a path that is gone
scripts/scan.mjs               Semgrep + Trivy
.githooks/  .github/workflows/ the hooks and CI that run them
```

Not every project gets every file. A library has no PRD; a script has no deployment doc.
Each one is either created or skipped with a written reason, never forgotten.

## The baseline

[`baseline.md`](skills/create-doc/templates/rules/baseline.md) is the part that is the same
everywhere: design (layers, SOLID, domain modelling), test first, security (secrets,
sensitive data, authorization, input, dependencies, scanning), data and migrations, errors
and operations, performance, frontend, git workflow, verification, and docs.

Rules state an intent, not a framework. A project keeps the intent, adapts the shape to its
stack, skips what has no meaning there, and writes each adaptation down in its `AGENTS.md`.

## The two layers

- **This pack (global)** generates and maintains. It holds nothing project-specific.
- **The project** holds its own documents and its own `finish` / `change-feature` /
  `new-module` skills, because their commands are the project's (`dotnet test` here,
  `pytest` there). They are committed, so they reach every clone and every agent.

## Updating

```bash
npx skills update -g      # the pack itself
```

Then, in each project that was set up earlier, ask for `sync-pack`. Files that are identical
everywhere (baseline, scripts, hooks) are replaced; a project's own documents are edited in
place, following [`CHANGELOG.md`](skills/sync-pack/CHANGELOG.md). A project's `finish` skill
mentions when a newer pack is installed.

## Requirements

- git, and Node 18+ for the scripts (the `skills` CLI itself needs a newer Node; see its README).
- Docker for the security scan.
- CI template: GitHub Actions only, for now.

## Working on the pack

```bash
node scripts/verify-pack.mjs   # versions agree, every skill has valid frontmatter, managed files exist
```

A release: raise `VERSION` in every skill folder, add the entry to
[`skills/sync-pack/CHANGELOG.md`](skills/sync-pack/CHANGELOG.md) saying what projects must
do, run the check, tag.
