---
name: finish
description: The checks before saying a change is done in this repository - build, tests, lint and type check, secret scan, dependency audit, docs and code map still true - then an honest report and, when the owner asked for commits, a commit without a push. Use at the end of every change, or when asked "is it done?", "check first", "commit", "sudah selesai?", "cek dulu".
---

<!-- Template. Fill the table with this project's real commands (each one run once to prove
     it works), delete rows that do not apply, delete this comment. Written by create-doc. -->

# Finish

"Done" means verified, and the report shows the result (`.agents/rules/baseline.md` §10). Run
what the change touched; when in doubt, run all of it. CI runs the same.

## Checks

| Touched | Run |
|---|---|
| {{Any backend source}} | `{{build, zero warnings}}`, `{{test}}` |
| {{Any frontend source}} | `{{test}}`, `{{typecheck}}`, `{{lint}}`, `{{build}}` |
| {{Shared code}} | both rows above |
| A schema or model | {{the migration exists; the snapshot test passes}} |
| A dependency or lockfile | `{{audit command}}` and the full scan below |
| A file added, moved or renamed | update `docs/code-map.md` {{or: run the generator}} |
| Always | `node scripts/check-secrets.mjs --all`, `node scripts/check-docs.mjs` |

{{Project traps for verifying, e.g. "Never start the API to verify: local config points at
production." or "Build with -c Release: a running app locks the Debug output."}}

## Full security scan

`node scripts/scan.mjs` (Semgrep + Trivy, needs Docker, takes minutes). Run it when:

- a dependency, lockfile, Dockerfile, compose file, CI workflow or proxy config changed;
- the change touches sign-in, permissions, file upload, encryption or anything that handles
  sensitive data (`AGENTS.md`, "Sensitive data");
- the owner asked for a commit, a pull request or a release;
- `/finish --scan` was typed.

Otherwise CI runs it on the pull request and on `{{main}}`. Docker not running: say the scan
was not run, do not report it as passed.

A finding is fixed. Accepting one is the owner's decision; then it is suppressed at its exact
place with the reason (`.semgrepignore`, an inline `nosemgrep`, `.trivyignore.yaml`).

## Before reporting

- Docs changed with the behaviour: commands and counts in `AGENTS.md`, the rule file,
  `docs/prd.md` when what the product does changed, a flow in `docs/code-map.md`.
- A new sensitive field is in the "Sensitive data" table of `AGENTS.md`.
- No real key, password or connection string in any file, test or message.
- {{Every user-facing string in every language.}}
- Pack version: if `~/.claude/skills/sync-pack/VERSION` or `~/.agents/skills/sync-pack/VERSION`
  exists and is newer than `version` in `.agents/pack.json`, add one line to the report
  ("pack X available, project on Y: run sync-pack"). Do not sync as part of finishing.

## Commit

Only when the owner asked for it or has a standing instruction to commit. Then:

- Not on `{{main}}`: create a branch (`feat/...`, `fix/...`) first.
- One commit per verified change: `type(scope): what changed` and a short why.
- Never `--no-verify`. A blocked commit means a secret is staged: remove it.
- **Never push or deploy** unless the owner asked for exactly that.

## Report (in the owner's language)

What changed and what the user will see; what was run, with the numbers; what was **not** run;
what is still open. A failure is reported with its output, not smoothed over.
