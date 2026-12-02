<!-- Template. Every command here was run once while writing this file, or is marked "not verified". -->

# Local development

## Requirements

| Tool | Version | Why |
|---|---|---|
| {{Node}} | {{24, see `.nvmrc`}} | {{frontend, scripts, git hooks}} |

## First run

1. {{clone, install}}
2. `node scripts/install-hooks.mjs` (enables the secret-scan hooks for this clone).
3. Configuration: copy each template and fill it in. Values come from the project owner.

| Template | Copy to | Holds |
|---|---|---|
| `.env.example` | `.env` | {{...}} |

4. {{database: how to get one locally, how migrations run}}
5. {{start command}} → {{URL}}

## What local config points at

{{Isolated local database, or shared, or production. If production: what must never be run locally.}}

## Everyday commands

| Task | Command |
|---|---|
| Run the tests | `{{...}}` |
| Add a migration | `{{...}}` |

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| {{...}} | {{...}} | {{...}} |
