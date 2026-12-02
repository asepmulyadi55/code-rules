# Changelog

What changed in the pack, and what a project that was set up with an earlier version has to
do. `sync-pack` reads this file: every entry says which files are affected and what to change.

Format of an entry:

```
## X.Y.Z — YYYY-MM-DD
### Managed (replaced as a whole)
- `path in the project`: what changed.
### Projects must (targeted edits to owned files)
- `path in the project`: the edit to make, and when it applies.
### Notes
- Anything a project should know but need not change.
```

Version numbers: a new or stricter rule that can turn a passing project red raises the
middle number; wording, fixes and additions that cannot break a project raise the last one.

## 0.1.0 — 2026-12-02

First version.

### Managed (replaced as a whole)
- `.agents/rules/baseline.md`: the engineering baseline (design, tests, security, sensitive
  data, data, operations, performance, frontend, git workflow, verification, docs).
- `scripts/check-secrets.mjs`, `scripts/scan.mjs`, `scripts/check-docs.mjs`,
  `scripts/install-hooks.mjs`, `.githooks/pre-commit`, `.githooks/pre-push`.

### Projects must
- Nothing: there is no earlier version.

### Notes
- GitHub Actions in the CI templates are pinned to commit SHAs (checkout v7.0.1,
  setup-node v7.2.0, setup-dotnet v6.1.0, setup-python v7.1.0, setup-go v7.1.0).
