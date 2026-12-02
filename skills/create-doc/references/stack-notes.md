# Reading the stack, and fitting the baseline to it

## Detect

Read manifests before asking. A monorepo has several rows; record each under `stack` in the manifest.

| Found | Means | Then read |
|---|---|---|
| `*.sln`, `*.csproj`, `global.json`, `Directory.Packages.props` | .NET | target framework, project references (they show the layers), test projects |
| `package.json` | Node / TypeScript | `dependencies` for the framework, `scripts`, `workspaces`, the lockfile (which package manager) |
| `next.config.*` | Next.js | `app/` or `pages/`, server actions, route handlers |
| `vite.config.*`, `angular.json`, `svelte.config.*`, `nuxt.config.*` | a browser frontend | the router file, the API client |
| `pyproject.toml`, `requirements*.txt`, `uv.lock`, `poetry.lock`, `manage.py` | Python | the framework (Django, FastAPI, Flask), the test runner, the lock tool |
| `go.mod` | Go | `cmd/`, `internal/`, the router |
| `composer.json`, `artisan` | PHP / Laravel | `app/`, `routes/` |
| `pom.xml`, `build.gradle*` | Java / Kotlin | modules, Spring profiles |
| `Cargo.toml` | Rust | workspace members |
| `pubspec.yaml` | Flutter / Dart | `lib/`, state management |
| `Dockerfile`, `compose*.yml` | it ships containers | what runs, which ports, what is mounted |
| `.github/workflows/`, `.gitlab-ci.yml`, `azure-pipelines.yml` | the CI host | what already runs |
| migrations folder, an ORM config, `schema.prisma`, `*.sql` | a database | engine, how the schema moves |
| `*.tf`, `k8s/`, `helm/` | infrastructure as code | what is declared, where state lives |

Also read: the README, any existing `AGENTS.md` / `CLAUDE.md` / `.cursor/rules`, the test
folders (they show what is already guarded), `.gitignore` (it shows what is secret), and the
last twenty commit subjects (they show the commit convention in use).

## Fit the layers

The intent is always the same (baseline §2): rules apart from the framework, thin entry
points, one place for data access. The shape differs:

| Stack | Usual shape |
|---|---|
| .NET | One project per layer (`Domain`, `Application`, `Infrastructure`, `Api`); project references enforce the direction; registrations in one extension method per layer |
| Node / TypeScript service (Express, Fastify, NestJS) | Folders per module, each with `domain`, `service`, `repository`, `routes`; a lint rule on import paths enforces the direction |
| Next.js | Rules in plain modules (`lib/<module>/`); route handlers and server actions validate, authorise and call one function; data access in one module per resource; server-only code imports `server-only` |
| Browser SPA (React, Vue, Angular, Svelte) | No business rules beyond presentation and input checking; one API client module; pages compose shared components; rules live on the server |
| Django | "Fat models, thin views" fits the domain intent; a `services.py` per app for workflows that span models; no queries in templates |
| FastAPI / Flask | Routers thin; `services/` for use cases; `repositories/` for queries; Pydantic models as the request and response types |
| Go | `cmd/<app>` wiring only; `internal/<module>` with the rule, the service and the store; interfaces declared where they are used |
| Laravel | Controllers thin; Form Requests validate; Actions or Services hold workflows; Eloquent models keep their own rules; API Resources are the response types |
| Spring | Controller → service → repository; DTOs at the edge; domain objects free of web and persistence annotations where the team can afford it |
| Flutter / mobile | UI → state holder → repository → API client; no secret in the app binary; rules that matter are enforced on the server |
| Script, CLI, library | One module for the logic (pure, tested), one thin entry point that parses arguments and prints; no layers beyond that |
| Static site | Baseline §2 reduces to "content apart from layout"; §4 reduces to secrets, dependencies and scanning |

## Fit the tests

| Stack | Unit | Contract / integration | UI |
|---|---|---|---|
| .NET | xUnit / NUnit, plain objects | `WebApplicationFactory` over an in-memory or container database | — |
| Node / TypeScript | Vitest or Jest | Supertest or the framework's inject, against a test database | Testing Library; Playwright for key flows |
| Python | pytest | the framework's test client | — |
| Go | `testing`, table-driven | `httptest` | — |
| PHP / Laravel | PHPUnit / Pest | feature tests | — |
| Java / Kotlin | JUnit | `@SpringBootTest` slices, Testcontainers | — |
| Flutter | `flutter test` | — | widget tests |

Use what the project already uses. Introduce a test tool only when there is none.

## What only the owner knows

Ask these in one message, and only the ones the code does not answer:

1. What the product is for and who uses it (roles).
2. What is deliberately out of scope.
3. Which data is sensitive, and any rule about it (retention, who may see it).
4. Where it is deployed, and whether local config points at shared or production data.
5. Who may commit, push and deploy (an agent, or only the owner).
6. The language for replies, and for UI text.
