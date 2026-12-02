---
name: setup-gates
description: Install the automatic checks that keep a repository safe - secret-scan git hooks on commit and push, a Semgrep + Trivy security scan script, a stale-docs check, dependency audit, and a GitHub Actions workflow that runs build, tests and scans on every pull request, every push to main, and weekly. Use after create-doc on a new project, when a repository has no CI or secret scanning, or when asked to "set up CI", "add security scanning", "add secret scan", "scan on merge", "pasang scan", "setup CI".
---

# Set up the gates

Rules in a document are followed when someone remembers. A gate does not need remembering:
a staged secret cannot be committed, a vulnerable dependency cannot be merged.

| Gate | Runs | Stops |
|---|---|---|
| `.githooks/pre-commit`, `pre-push` | every commit and push, locally | credentials and secret files |
| `scripts/check-docs.mjs` | `finish`, CI | docs and code map naming a path that is gone |
| `scripts/scan.mjs` | `finish` (when it matters), CI, weekly | SAST findings; HIGH/CRITICAL dependencies, config and secrets |
| Dependency audit of the stack | `finish`, CI | known-vulnerable packages |
| `.github/workflows/ci.yml` | every pull request and push to main | anything above, plus build, tests, lint |

Per-stack commands and scanner rule sets: [`references/stack-gates.md`](references/stack-gates.md).
Files to install: `assets/`. All of them need only git, Node 18+ and (for the scan) Docker.

## Rules for this skill

- Do not commit, push or change repository settings on the host without being asked.
- An existing hook, CI workflow or scanner config is kept: read it, add what is missing,
  and say what was left alone. Never replace a team's pipeline silently.
- A finding is never hidden to get a green run. Fix it, or report it and let the owner
  decide; an accepted finding is suppressed at its exact place with its reason.

## Steps

1. **Read the project**: `.agents/pack.json` (stack), `AGENTS.md` (commands), the git host
   (`git remote -v`), the default branch, what `.github/workflows/`, `.githooks/`, `.husky/`
   or `.pre-commit-config.yaml` already hold. Only GitHub Actions has a template here: on
   another host, install everything except the workflow and say that CI is still to be written.

2. **Install the managed scripts** (copied unchanged; settings go in the config files):

   | From `assets/` | To the project |
   |---|---|
   | `scripts/check-secrets.mjs`, `scan.mjs`, `check-docs.mjs`, `install-hooks.mjs` | `scripts/` |
   | `githooks/pre-commit`, `githooks/pre-push` | `.githooks/` |

   A project that already runs hooks through another tool (husky, pre-commit): keep that
   tool and add a call to `node scripts/check-secrets.mjs` (and `--push` on pre-push) to it,
   instead of installing `.githooks/`.

3. **Write the config files** (owned by the project; merge into existing ones):
   - `.gitignore`: add the lines of `assets/config/gitignore-secrets` that are missing.
   - `.gitattributes`: add the lines of `assets/config/gitattributes` (hooks must keep LF).
   - `.secretscan.json`: only when the stack needs it (`references/stack-gates.md`).
   - `.scan.json` from `assets/config/scan.json`: set `semgrep` to the rule sets of the
     stack and `skipDirs` to the build output folders that exist.
   - `.semgrepignore` from `assets/config/semgrepignore`: generated and third-party folders.
   - A committed template for every secret file found (`.env` → `.env.example`, values
     replaced by placeholders), when missing.

4. **Enable the hooks** for this clone: `node scripts/install-hooks.mjs`. Then make it
   automatic for the next clone, the way the stack allows (`references/stack-gates.md`);
   where there is no install step, it is step 2 of "New machine" in `AGENTS.md`.

5. **Write the workflows** from `assets/github/ci.yml` and `assets/github/weekly-scan.yml`
   into `.github/workflows/`. Replace the `build` job with the block for the stack
   (`references/stack-gates.md`): one job per deliverable in a monorepo, the same commands
   `AGENTS.md` lists. Set the default branch name. Remove the `docs` job only if the project
   has no docs to check.

6. **Run every gate once**, here, and read the output:
   - `node scripts/check-secrets.mjs --all`
   - `node scripts/check-docs.mjs`
   - the dependency audit of the stack
   - `node scripts/scan.mjs` (Docker not running: say it was not run)

   **A credential found in a tracked file is urgent.** Stop and tell the owner at once: if
   it was ever pushed it must be rotated, and removing it from the file does not remove it
   from history. Do not print the value.

   Other findings: fix what is a clear fix (a dependency with a patched version, a missing
   ignore line). List the rest for the owner with file, rule and a suggested fix. Do not
   weaken a scanner to pass.

7. **Record it.**
   - `AGENTS.md`: the commands block, the CI sentence, step 2 of "New machine".
   - `.claude/skills/finish/SKILL.md`: the "Always" row and the full-scan section.
   - `.agents/pack.json`: one `managed` row with its `git hash-object` per script and hook;
     `owned` rows for the workflows and config files.

8. **Tell the owner what only they can do**, with the exact steps:
   - **Branch protection**, so a red check really blocks a merge: require the CI jobs as
     status checks on the default branch (GitHub: Settings → Branches / Rulesets). The
     workflow alone reports; it does not block.
   - **Security alerts** of the host for dependencies (GitHub: Dependabot alerts and
     security updates), so an advisory published between pushes still reaches them.
   - Push the branch and watch the first CI run; a first run often needs one fix.

   Offer to do the first two with `gh` only if they ask.

9. **Report**: what was installed, what already existed and was kept, the result of each
   gate with its numbers, findings still open, and what was not run.
