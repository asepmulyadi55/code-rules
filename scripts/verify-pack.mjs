#!/usr/bin/env node
// Consistency check for the pack itself:  node scripts/verify-pack.mjs
// Every skill has frontmatter the `skills` CLI accepts, all VERSION files agree, the
// changelog has an entry for that version, and every file a skill promises exists.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skillsDir = path.join(root, 'skills');
const problems = [];
const read = (...p) => readFileSync(path.join(...p), 'utf8');

const skills = readdirSync(skillsDir).filter((d) => statSync(path.join(skillsDir, d)).isDirectory());
const versions = new Map();

for (const skill of skills) {
  const dir = path.join(skillsDir, skill);
  if (!existsSync(path.join(dir, 'SKILL.md'))) { problems.push(`${skill}: no SKILL.md`); continue; }
  const text = read(dir, 'SKILL.md').replace(/\r\n/g, '\n');
  const front = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!front) { problems.push(`${skill}: SKILL.md has no frontmatter`); continue; }
  const name = front[1].match(/^name:\s*(.+)$/m)?.[1].trim();
  const description = front[1].match(/^description:\s*(.+)$/m)?.[1].trim();
  if (name !== skill) problems.push(`${skill}: frontmatter name is "${name}", folder is "${skill}"`);
  if (!/^[a-z0-9-]+$/.test(skill)) problems.push(`${skill}: name must be lowercase letters, digits and hyphens`);
  if (!description) problems.push(`${skill}: no description`);
  else if (description.length > 1024) problems.push(`${skill}: description is ${description.length} characters (keep it under 1024)`);

  if (!existsSync(path.join(dir, 'VERSION'))) problems.push(`${skill}: no VERSION file`);
  else versions.set(skill, read(dir, 'VERSION').trim());

  // Relative links in SKILL.md must resolve inside the skill.
  for (const m of text.matchAll(/\]\((?!https?:|#)([^)\s]+)\)/g)) {
    const target = m[1].split('#')[0];
    if (target && !existsSync(path.join(dir, target))) problems.push(`${skill}: SKILL.md links to missing ${target}`);
  }
  // A nested SKILL.md would be picked up as a skill of its own.
  const nested = (d) => readdirSync(d).flatMap((n) => {
    const full = path.join(d, n);
    if (statSync(full).isDirectory()) return nested(full);
    return n === 'SKILL.md' && d !== dir ? [path.relative(root, full)] : [];
  });
  for (const file of nested(dir)) problems.push(`${file}: rename to SKILL.template.md, or the CLI may install it as a skill`);
}

const distinct = [...new Set(versions.values())];
if (distinct.length > 1) problems.push(`VERSION files disagree: ${[...versions].map(([s, v]) => `${s}=${v}`).join(', ')}`);
const version = distinct[0];
if (version && !/^\d+\.\d+\.\d+$/.test(version)) problems.push(`VERSION "${version}" is not X.Y.Z`);
if (version && !read(skillsDir, 'sync-pack', 'CHANGELOG.md').includes(`## ${version} `)) {
  problems.push(`skills/sync-pack/CHANGELOG.md has no entry "## ${version} — <date>"`);
}

// Files the skills copy into projects.
const promised = [
  'create-doc/templates/AGENTS.md', 'create-doc/templates/rules/baseline.md', 'create-doc/templates/rules/area.md',
  'create-doc/templates/claude/CLAUDE.md', 'create-doc/templates/docs/prd.md', 'create-doc/templates/docs/architecture.md',
  'create-doc/templates/docs/code-map.md', 'create-doc/templates/docs/local-development.md',
  'create-doc/templates/docs/deployment.md', 'create-doc/templates/docs/decisions/0000-template.md',
  'create-doc/templates/skills/finish/SKILL.template.md', 'create-doc/templates/skills/change-feature/SKILL.template.md',
  'create-doc/templates/skills/new-module/SKILL.template.md',
  'setup-gates/assets/scripts/check-secrets.mjs', 'setup-gates/assets/scripts/scan.mjs',
  'setup-gates/assets/scripts/check-docs.mjs', 'setup-gates/assets/scripts/install-hooks.mjs',
  'setup-gates/assets/githooks/pre-commit', 'setup-gates/assets/githooks/pre-push',
  'setup-gates/assets/github/ci.yml', 'setup-gates/assets/github/weekly-scan.yml',
  'setup-gates/assets/config/scan.json', 'setup-gates/assets/config/semgrepignore',
  'setup-gates/assets/config/gitignore-secrets', 'setup-gates/assets/config/gitattributes',
];
for (const file of promised) {
  if (!existsSync(path.join(skillsDir, file))) problems.push(`missing skills/${file}`);
}
// Shell hooks with CRLF fail on Linux and macOS.
for (const hook of ['pre-commit', 'pre-push']) {
  const file = path.join(skillsDir, 'setup-gates/assets/githooks', hook);
  if (existsSync(file) && readFileSync(file).includes(13)) problems.push(`skills/setup-gates/assets/githooks/${hook} has CRLF line endings`);
}

if (problems.length) {
  console.error(`verify-pack: ${problems.length} problem(s):\n`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log(`verify-pack: ${skills.length} skills (${skills.join(', ')}), version ${version}, all files present`);
