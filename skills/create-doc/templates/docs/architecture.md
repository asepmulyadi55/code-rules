<!-- Template. Describe what the code really does today; a plan is marked "planned".
     Where each feature lives is code-map.md; rules for a change are AGENTS.md. Do not repeat them. -->

# Architecture

## System at a glance

{{One diagram or list: who calls what. Clients, services, database, external systems.}}

```
{{browser}} → {{API}} → {{database}}
                 ↘ {{mail provider}}
```

## Repository layout

| Path | Holds |
|---|---|
| `{{src/domain/}}` | {{...}} |

## Layers and dependencies

{{Which folder or project is which layer, and the direction of dependencies. What enforces it
(a test, a lint rule).}}

## A request, end to end

{{One real example, from the entry point to the database and back: the file at each step.}}

## Data

- Database: {{engine, how the schema is migrated, where migrations live}}.
- {{Main entities and how they relate, in one short table or list.}}
- Files and media: {{where stored, how access is checked}}.

## Authentication and authorization

{{Who issues identity, how the server validates it, where permissions and record scope are
enforced, how a session ends.}}

## Sensitive data and secrets

{{Where secrets come from at run time. The inventory of sensitive fields is in AGENTS.md:
link to it, describe here how encryption and masking work.}}

## Background work and integrations

| Job or integration | Trigger | What it does | When it fails |
|---|---|---|---|
| {{...}} | {{...}} | {{...}} | {{...}} |

## Errors, logging, configuration

{{How errors become responses, where logs go, how configuration reaches the app per environment.}}

## Decisions

The reasons behind the shape above are in [`decisions/`](decisions/).
