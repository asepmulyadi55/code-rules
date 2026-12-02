<!-- Template. Every path must be real: `node scripts/check-docs.mjs` fails on one that is not.
     Paths written relative to one common folder: declare that folder once in a comment of
     its own, in the form "check-docs: roots apps/web" (see the header of scripts/check-docs.mjs).
     Keep it an index. Explanations belong in architecture.md. -->

# Code map

Where each feature lives, so a change starts at the right files instead of a search through
the repository. Find the feature in the tables, read those files, then the flow below if it
has one. How the system works as a whole: [`architecture.md`](architecture.md). The rules for
a change: [`AGENTS.md`](../AGENTS.md).

Keep it current: a file added, moved or renamed updates this map in the same change.
{{If a generator exists: "Sections 1 and 2 are generated: run `<command>`; `<test command>`
fails while they are stale." Otherwise: "`node scripts/check-docs.mjs` fails when a path
named here no longer exists."}}

## 1. Modules

| Module | Entry point (route or command) | Logic | Data | Tests |
|---|---|---|---|---|
| {{Payments}} | `{{src/api/payments.ts}}` `/api/payments` | `{{src/payments/service.ts}}` | `{{src/payments/repository.ts}}` | `{{tests/payments/}}` |

## 2. Screens (when there is a UI)

| Screen | Route | File | Calls |
|---|---|---|---|
| {{Payment list}} | `/payments` | `{{web/src/pages/Payments.tsx}}` | `/api/payments` |

## 3. Flows that cross files

Only flows whose path through the code is not visible from the file names.

### {{A request, from client to database}}

{{entry file}} → {{service}} → {{repository}} → {{table}}. {{The one thing that surprises.}}

## 4. Guards: what fails when a step is missed

| Missed | Fails |
|---|---|
| A path in this map no longer exists | `node scripts/check-docs.mjs` |
| A credential staged | the secret-scan hook, `node scripts/check-secrets.mjs` |
| {{Model changed without a migration}} | `{{test name}}` |
