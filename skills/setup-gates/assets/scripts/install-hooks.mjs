#!/usr/bin/env node
// Enables the git hooks in .githooks for this clone:  node scripts/install-hooks.mjs
// Each clone needs it once (git does not carry the setting). Wire it into the project's
// install step where there is one (npm "prepare", a Makefile target, the setup doc).
// A silent no-op where there is no git checkout (container builds).
// Managed by the code-rules pack: do not edit in the project.
import { chmodSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
try {
  if (existsSync(path.join(root, '.git')) && existsSync(path.join(root, '.githooks'))) {
    // Git ignores hooks without the execute bit on Linux/macOS; Windows does not record it.
    for (const hook of ['pre-commit', 'pre-push']) {
      const file = path.join(root, '.githooks', hook);
      if (existsSync(file)) chmodSync(file, 0o755);
    }
    execFileSync('git', ['config', 'core.hooksPath', '.githooks'], { cwd: root, stdio: 'ignore' });
  }
} catch {
  // No git on PATH: nothing to enable.
}
