<!-- Template for .agents/rules/<area>.md (backend, frontend, database, mobile, infrastructure).
     Project specifics only: how this project meets the baseline in this area. Do not copy
     baseline rules here; link to the section. Every rule names a real file as its example. -->

# {{Area}} rules

Applies to `{{glob, e.g. src/**/*.ts}}`. Read [`baseline.md`](baseline.md) first; this file
adds what is specific to this project.

## 1. Structure

{{Where things go in this area: the folder per layer or feature, and the smallest complete
example to copy (a real module).}}

## 2. Conventions

| Topic | Rule here | Example |
|---|---|---|
| {{Errors}} | {{Throw `NotFoundError`; the handler in `src/http/errors.ts` maps it}} | `{{src/payments/service.ts}}` |
| {{Validation}} | {{...}} | {{...}} |
| {{Naming}} | {{...}} | {{...}} |

## 3. Tests

{{Which kind of test goes where, the helper to build test data, the command for this area only.}}

## 4. Checklist for something new

1. {{Each step a new module / page / table needs here, in order. The `new-module` skill walks it.}}

## 5. Deliberately left as it is

- {{A known imperfection and why it stays, so nobody "fixes" it.}}
