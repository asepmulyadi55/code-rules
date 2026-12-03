---
trigger: always_on
---

<!-- Managed by the code-rules pack. Identical in every project: do not edit it here.
     Project specifics and deliberate exceptions go in AGENTS.md ("Adaptations"). -->

# Engineering Baseline

The fundamentals every project follows, whatever its language or framework. Project specifics
live in `AGENTS.md` and the rule file of each area. Where a project rule contradicts this file,
the project rule wins and says why.

## Adapting to the stack

Each rule states an **intent**. The shapes named here (separate layers, kinds of test, tools)
are the usual way to reach it. When a technology cannot take a shape (a serverless function, a
mobile app, a static site, a script), keep the intent and use the closest fit:

| Intent | Example of a closest fit |
|---|---|
| Business rules live apart from the framework | Plain modules (`lib/domain/`), none in components, pages or route handlers |
| Thin entry points | A handler validates input, checks permission, calls one function |
| One place for data access | One module per resource; UI code never calls the database or a third-party API directly |
| Test first | Unit tests for the plain modules, component tests for UI, end-to-end tests for the flows that matter |
| Secrets never reach the client | Only variables the framework marks public are public, so no secret gets that mark |
| Fail-closed authorization | A middleware or wrapper that denies by default; each route opts in |
| Separate layers | A small app keeps the layers as folders in one project |

Write each adaptation and its reason in `AGENTS.md`, so the next person does not "fix" it back.
Skip a rule only when it has no meaning in the project (no database, no frontend, no server),
and write that down too. A rule that is merely inconvenient is not skipped.

## 1. How an agent works here

- **Orient first.** Read `AGENTS.md`, then the rule file for the area you touch. Find the code
  through `docs/code-map.md` before searching. Read the code you change and its tests.
- **Act when you can; ask only for the owner's decisions** (product rules, data, anything
  irreversible or outward-facing). Pick the conventional option for everything else and say so.
- **Never without an explicit request:** commit, push, create or switch branches, deploy, run
  anything against a server, or a destructive command (delete files or data, reset, force).
- **Local config may point at production.** Until `AGENTS.md` says otherwise, treat every local
  write, migration, seed or user change as a production change: read-only checks only unless
  the owner asked. Starting an app that migrates on start-up *is* a migration.
- **Report honestly.** "Done" means verified (section 10) and shows the result. Say what was
  not run, what failed, and what is still open.
- Reply in the owner's language; code, comments, commit text and docs are in English unless
  `AGENTS.md` says otherwise.

## 2. Design

- **Layers, dependencies pointing inward.** Entry point → use case → domain; infrastructure
  implements what the use case needs. The domain depends on nothing.

| Layer | Holds | Must not |
|---|---|---|
| Domain | Entities **with behaviour** (they enforce their own rules), value objects, domain errors | Reference the ORM, the web framework or other layers |
| Application | One use-case service per module, **ports** (interfaces for what it needs from outside), read models | Touch the database, HTTP or files directly |
| Infrastructure | Port implementations: queries, identity, external services | Contain business rules |
| Entry point (API, UI, CLI, job) | Bind input, call one use case, map the result | Contain rules or queries |

- **SOLID in practice:** one reason to change per unit; extend by adding a module, not by
  branching inside a shared one; depend on a port, not an implementation; ports split by what
  the caller needs (commands apart from queries); a subtype never breaks what its base promises.
- **Model the domain in its own words** (DDD): names in code are the words the owner uses. A
  rule lives in the object it is about, not in the handler that happens to call it.
- **Use the paradigm the language is built for.** Objects where state and behaviour belong
  together, plain functions and data where they do not. Composition before inheritance.
- **Simple first:** no abstraction before the second real use, no feature nobody asked for, no
  configuration for a value that never changes. Duplication is cheaper than the wrong abstraction.
- **Dependencies are passed in**, never reached for: no hidden globals, no `new` of a service
  inside a rule. Time comes from an injected clock; store and compare in UTC.
- **Errors map to responses in one place** (invalid input 400, forbidden 403, not found 404,
  conflict 409, dependency down 503). Throw the error; never build a response by hand.
- **Requests and responses are their own types**, never the stored entity: an entity sent out
  leaks fields, an entity bound from input lets a client set ids, owners and timestamps.

## 3. Test first

1. **Refactoring existing behaviour:** write characterization tests against the current code
   first and see them pass (or fail for a known bug, written down).
2. **New rule or bug fix:** failing test first (red), then the fix (green), then clean up.
   A security fix is a bug fix: it gets a test that fails on the old code.
3. **Lowest layer that can see the rule:** a domain rule with plain objects and no mocks; a use
   case with its ports replaced; the contract of an entry point (status, shape, permission,
   scope) through the real wiring; UI logic and components with a component test.
4. **Structural tests guard what review forgets:** every endpoint declares a permission, the
   model matches the last migration, every service resolves from the real registrations, the
   domain references no framework.
5. Test data is realistic: what the database enforces, the test provides.
6. A contract test sends what the real client sends, copied from its code, not a format the
   test author prefers.
7. Input the server cannot use is refused with a message, never answered as an empty success.
8. Tests need no network, no real database and no clock: they run anywhere, in any order.

## 4. Security (non-negotiable)

**Secrets**
- Never print, log, commit or paste a real key, password, token or connection string; use a
  placeholder. Files that hold secrets are gitignored and excluded from built images; a
  template (`.env.example`) with placeholders is committed in their place.
- A secret-scan hook runs on commit and push. Never bypass it (`--no-verify`): a blocked commit
  means a secret is staged, so remove it.
- A secret that reached a remote is compromised: rotate it. Deleting the commit is not enough.
- After moving files, check that secret files are still ignored (`git check-ignore -v <file>`).
- Server-side keys never reach a client (browser, mobile app, public repository). The client
  gets only keys made to be public.

**Sensitive data** (personal data, credentials, payment and health data, anything a user would
not want published)
- `AGENTS.md` lists which fields are sensitive and where they are stored. A new one is added there.
- Collect and keep only what the feature needs; delete it when the purpose ends.
- Never in logs, error messages, URLs, analytics or test fixtures. Mask it where it is shown.
- Never returned by a read path that does not need it; list endpoints return the minimum.
- Encrypted in transit always (TLS), and at rest when it identifies a person or grants access.
  Passwords are stored only as a slow salted hash, by the platform's own library.
- Production data is not copied to a laptop or a test environment unless anonymised.

**Authentication and authorization**
- **Fail closed.** Every endpoint declares its permission or is explicitly anonymous; one that
  declares nothing is denied. A test enforces it.
- The server enforces everything. Hiding a button is convenience, not a control.
- **Scope every record** (tenant, owner, team): a single record outside the caller's scope is
  403; a list filter outside the scope falls back to the scope and never widens it.
- **Never trust ownership sent by the client.** Look up the real owner on the server.
- Validate tokens fully (issuer, audience, signature, expiry). Privileged roles use MFA;
  sessions expire when idle.
- Least privilege everywhere: each service, job and tool gets its own account with only the
  rights it uses. Read-only tooling uses a read-only role.

**Input, output and files**
- Validate input on the server, whatever the client checks. Queries are parameterised, never
  built by joining strings. Output is encoded for where it goes (HTML, SQL, shell, a URL).
- File paths: refuse `..`, absolute paths, backslashes and anything outside the storage root;
  a refused path answers like a missing file. The check gives the same answer on every OS.
- Uploads are checked by content (the file signature) against an allow-list; the stored name
  and type come from that check, never from the client's file name or `Content-Type`.
- Private files are served only through an endpoint that checks who may read them.
- Public forms and sign-in are rate limited; public forms also verify a CAPTCHA on the server.

**Dependencies**
- Before adding a package: it is maintained (a release in the last 12 months, not deprecated
  or archived), its latest version has no open HIGH/CRITICAL advisory, and it is installed at
  that latest stable version. Prefer the platform or a package already in the project. A
  package that fails the check is not added: pick another.
- Versions are pinned by a committed lockfile; installs in CI use the lockfile exactly.
- HIGH/CRITICAL advisories fail CI. Fix by updating; when no fixed version exists, replace
  what pulls it in; only if neither works is it accepted, in writing, with the reason and a
  review date.
- New advisories surface without a push: a scheduled scan and the host's security alerts.

**Scanning**
- CI runs a SAST scanner and a dependency, configuration and secret scanner on every pull
  request and on the main branch, and again on a schedule. A red scan is not merged.
- Turn on the platform's own security analyzers and treat their warnings as errors.
- An accepted finding is suppressed at its exact place with the reason next to it, never by
  switching a rule off for the whole project.
- A dynamic scan of a running site is passive only against production.

**Infrastructure** (when the project ships containers or runs a server)
- Runtime images carry only what runs: multi-stage build, no build tools or dev dependencies,
  a non-root user, OS fixes applied at build.
- Only what must be public is exposed; databases and admin tools are not reachable from outside.
- Security headers and TLS settings are verified from outside, not assumed.

## 5. Data and migrations

- A schema change comes with a versioned migration in the same change; a test fails otherwise.
- Migrations are forward-compatible with the code that is running during a deploy: add first,
  remove in a later release.
- No per-run values (`now`, random ids) in seed data.
- Work that must be all-or-nothing is one transaction. An operation that can be retried gives
  the same result twice.
- Indexes follow real filters and sorts, nothing speculative.
- Deleting a parent never silently deletes content someone else owns: read the existing delete
  behaviour before changing a relationship.
- Backups run on a schedule, and a restore has actually been tried.
- A maintenance job never treats "not found from this machine" as "gone".

## 6. Errors, logging and operations

- Fail loudly and early: an error is handled where something useful can be done about it, or
  it travels up. Never an empty `catch`, never a default value that hides a failure.
- A user sees what went wrong and what to do; the log holds the detail. Stack traces and
  internal names never reach a user.
- Logs are structured, carry a correlation id per request, and hold no secret or sensitive data.
- Configuration comes from the environment, not from code: the same build runs everywhere.
  Every setting has a documented name in the committed template.
- A service exposes a health check, starts and stops cleanly, and puts a timeout on every
  call that leaves the process.
- Every release can be rolled back, and the way to do it is written down before it is needed.

## 7. Performance

- Measure before optimising, and keep the measurement with the change.
- Lists are paged, on the server. Reads select only the columns they show and never query
  inside a loop (N+1).
- Slow or unreliable work (mail, exports, calls to other systems) runs outside the request.
- A cache has an owner, a lifetime and a way to be cleared; it never holds data of one user
  under a key another user can reach.

## 8. Frontend (when there is one)

- Type checking stays on: no switched-off files, no blanket `any`.
- Every screen handles loading, empty and error states, and shows the server's message in place.
- All data goes through the API layer; components do not call the network directly.
- Shared components take their configuration as input; no app-specific text inside them.
- Every user-facing string comes from the translation files when the product has more than
  one language, in all of them at once.
- Usable by keyboard, readable by a screen reader (labels, roles, contrast), usable on a phone.
- Forms keep what the user typed when a request fails, and ask before discarding it.

## 9. Git workflow

- The main branch always builds and passes. Work happens on a short-lived branch
  (`feat/...`, `fix/...`) and reaches main through a pull request with green checks.
- One commit per verified change, small enough to review: `type(scope): what changed`, and a
  short why when it is not obvious.
- Never rewrite published history, never force-push a shared branch, never bypass a hook.
- Generated files, build output, dependencies and secrets are not committed.
- A release is a tag made from main by one script or pipeline, never a hand-run build.

## 10. Verify before "done"

Build with zero warnings, lint and format, run every test suite, type-check, build each
deliverable, run the secret scan and the dependency audit, check that the docs still match.
CI runs the same; a red CI is not done. The project's `finish` skill holds the exact commands.

When behaviour, a command, a path or a count that a document states has changed, that document
changes in the same commit, and so does `docs/code-map.md` when a file was added, moved or renamed.

## 11. Code and comments

- Targeted edits that read like the surrounding code: its naming, idiom and comment density.
- Names say what a thing is for; a function does one thing and is short enough to read at once.
- Comments explain *why* (a decision, a trap, an owner rule) in one or two short lines; never
  restate what the code does. No commented-out code, no `TODO` without an owner or an issue.
- Formatting and lint rules are enforced by tools, not by review.

## 12. Docs: few, each with one job

| File | Job |
|---|---|
| `AGENTS.md` | Start here: what the project is, commands, project rules, links |
| `.agents/rules/baseline.md` | This file, identical in every project |
| `.agents/rules/<area>.md` | Project specifics per area (backend, frontend, database, ...) |
| `docs/prd.md` | What the product does, for whom, and what it deliberately does not do |
| `docs/architecture.md` | How the system fits together and why |
| `docs/code-map.md` | Where each feature lives: entry point, logic, data, tests |
| `docs/local-development.md` | From clone to running |
| `docs/deployment.md` | Build, release, rollback, server setup |
| `docs/decisions/NNNN-*.md` | Decisions with their reasons; superseded ones stay, marked |

Which of these a project has, and why the others were skipped, is recorded in
`.agents/pack.json`. Do not repeat content across files: link to the one place that owns it.
