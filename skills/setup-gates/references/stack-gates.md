# Gates per stack

Use the commands the project already has (`AGENTS.md`, the package scripts, a Makefile)
before the generic ones here. Check a tool's current flags and an action's current major
version when unsure: this table ages.

## Build, test, lint, audit

| Stack | Build (warnings fail) | Test | Lint / format / types | Dependency audit (HIGH/CRITICAL fail) | Lockfile |
|---|---|---|---|---|---|
| .NET | `dotnet build -c Release -warnaserror` | `dotnet test -c Release --no-build` | `dotnet format --verify-no-changes` | `dotnet list package --vulnerable --include-transitive` (exits 0: fail when the output says "has the following vulnerable packages") | `packages.lock.json` or central `Directory.Packages.props` |
| Node (npm) | `npm run build` | `npm test` | `npx tsc --noEmit`, `npm run lint` | `npm audit --audit-level=high` | `package-lock.json`, install with `npm ci` |
| Node (pnpm) | `pnpm build` | `pnpm test` | `pnpm tsc --noEmit`, `pnpm lint` | `pnpm audit --audit-level high` | `pnpm-lock.yaml`, `pnpm install --frozen-lockfile` |
| Python | — | `pytest` | `ruff check .`, `ruff format --check .`, `mypy` or `pyright` | `pip-audit` | `uv.lock`, `poetry.lock`, or hashed `requirements.txt` |
| Go | `go build ./...` | `go test ./...` | `go vet ./...`, `gofmt -l .` (must print nothing) | `govulncheck ./...` | `go.sum` |
| PHP | — | `vendor/bin/phpunit` or `php artisan test` | `vendor/bin/phpstan`, `vendor/bin/pint --test` | `composer audit` | `composer.lock` |
| Java / Kotlin | `mvn -B verify` or `gradle build` | (part of the build) | the build's own checks | Trivy in `scripts/scan.mjs` reads the lock or `pom.xml` | Gradle lockfile when used |
| Rust | `cargo build --locked` | `cargo test --locked` | `cargo clippy -- -D warnings`, `cargo fmt --check` | `cargo audit` | `Cargo.lock` |
| Flutter | `flutter build <target>` | `flutter test` | `flutter analyze`, `dart format --set-exit-if-changed .` | Trivy in `scripts/scan.mjs` reads `pubspec.lock` | `pubspec.lock` |

Whatever the stack, `scripts/scan.mjs` (Trivy) also reads every lockfile it finds, so a
stack without its own audit tool is still covered in CI.

## Semgrep rule sets (`.scan.json` → `semgrep`)

Always: `p/default`, `p/secrets`. Add per language and per kind of file present:

| Present | Add |
|---|---|
| C# | `p/csharp` |
| TypeScript / JavaScript | `p/typescript`, `p/javascript` |
| React | `p/react` |
| Python | `p/python` |
| Go | `p/golang` |
| Java | `p/java` |
| PHP | `p/php` |
| Ruby | `p/ruby` |
| Dockerfile | `p/dockerfile` |
| nginx config | `p/nginx` |
| Terraform | `p/terraform` |
| Kubernetes manifests | `p/kubernetes` |

A rule set name that does not exist makes the scan fail with an error, not pass: check the
first run. The registry lists them at `https://semgrep.dev/p/<name>`.

## Secret files of the stack (`.secretscan.json` → `blockedFiles`)

The script already blocks `.env*` (except `.example` / `.sample` / `.template`), keys and
certificates, SSH keys, `secrets.json`, service-account files, Terraform state and
`.tfvars`, and database dumps. Add what the stack keeps secrets in:

| Stack | Add | Commit instead |
|---|---|---|
| .NET, when real values live in `appsettings.json` | `["(^|/)appsettings(?!\\.Development\\.json$)(\\.[^/]+)?\\.json$", "real settings file"]` | `appsettings.json.example` |
| Laravel | nothing (`.env` is covered) | `.env.example` |
| Android | `["(^|/)(keystore|local)\\.properties$", "signing or local config"]` | a documented template |
| iOS | `["\\.mobileprovision$", "provisioning profile"]` | — |

Translation files full of the word "password" are not secrets: put their folder in `skipPaths`.

## Enabling the hooks on every clone

Git does not carry `core.hooksPath`, so each clone runs `node scripts/install-hooks.mjs` once.
Make that happen without thinking:

| Stack | Where |
|---|---|
| Node | `package.json` → `"prepare": "node scripts/install-hooks.mjs"` (runs on `npm install`) |
| Has a Makefile or task runner | a `setup` target that calls it; documented as the first step |
| .NET | a line in `docs/local-development.md`; or an MSBuild target in `Directory.Build.targets` that runs it once per restore |
| Python, Go, PHP, others | step 2 of "New machine" in `AGENTS.md` |

## CI build job per stack

Replace the placeholder `build` job in `assets/github/ci.yml`. In a monorepo, one job per deliverable.

**Every action is pinned to a full commit SHA**, with its version in a comment: a tag such as
`@v7` can be repointed by whoever controls the action, and the scan (`p/default`) fails on
it. To pin an action not listed here, or to raise one, take the SHA from the action's own
repository and never from memory:

```bash
git ls-remote --tags https://github.com/actions/setup-node.git
```

**.NET**
```yaml
  build:
    name: .NET build + test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-dotnet@0f4a354dd5547a28c70b7853dbd95d5b67886e73 # v6.1.0
        with:
          global-json-file: global.json   # or: dotnet-version: 10.0.x
      - run: dotnet restore
      - run: dotnet build -c Release --no-restore -warnaserror
      - run: dotnet test -c Release --no-build --verbosity minimal
      - name: Vulnerable NuGet packages
        run: |
          dotnet list package --vulnerable --include-transitive | tee vulnerable.txt
          if grep -q "has the following vulnerable packages" vulnerable.txt; then exit 1; fi
```

**Node / TypeScript**
```yaml
  build:
    name: Build + test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version-file: .nvmrc   # or: node-version: 24
          cache: npm
      - run: npm ci
      - run: npm test
      - run: npx tsc --noEmit
      - run: npm run lint --if-present
      - run: npm run build --if-present
      - run: npm audit --audit-level=high
```

**Python**
```yaml
  build:
    name: Test + lint
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-python@6d4fd22b20465ccc0f7354476588e8df7c9ca0e0 # v7.1.0
        with:
          python-version-file: pyproject.toml   # or: python-version: '3.13'
      - run: pip install -r requirements.txt -r requirements-dev.txt   # or the project's lock tool
      - run: ruff check .
      - run: pytest
      - run: pip install pip-audit && pip-audit
```

**Go**
```yaml
  build:
    name: Build + test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-go@d8cbb8045d7f43706b9177cceb36c1f91a6644d5 # v7.1.0
        with:
          go-version-file: go.mod
      - run: go build ./...
      - run: go vet ./...
      - run: go test ./...
      - run: go install golang.org/x/vuln/cmd/govulncheck@latest && govulncheck ./...
```

Other stacks: the same four steps (set up the runtime, install from the lockfile, build and
test, audit) with the commands from the first table.
