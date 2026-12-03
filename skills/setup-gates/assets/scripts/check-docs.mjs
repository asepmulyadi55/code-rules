#!/usr/bin/env node
// Fails when a document points at a file or folder that no longer exists, so a moved or
// renamed file cannot leave the docs and the code map silently wrong. No dependencies.
//   node scripts/check-docs.mjs                 the default set (below)
//   node scripts/check-docs.mjs docs/a.md ...   only these files
//
// Checked: relative Markdown links, and `backticked/paths.ext` or `backticked/folders/`
// (a slash, no spaces, and a file extension or a trailing slash). A path is looked up from
// the repository root, then from the document's own folder, then from any extra root the
// document declares:   <!-- check-docs: roots apps/web, apps/api -->
// Not checked: fenced code blocks, URLs, patterns (*, <name>, {a,b}, ...), and any line
// holding "check-docs: ignore".
// Managed by the code-rules pack: do not edit in the project.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
process.chdir(root);

// baseline.md is the same in every project and names example paths: not checked.
const SKIP = new Set(['.agents/rules/baseline.md']);

function markdownIn(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = `${dir}/${name}`;
    if (statSync(full).isDirectory()) return markdownIn(full);
    return name.toLowerCase().endsWith('.md') ? [full] : [];
  });
}

const given = process.argv.slice(2);
const files = (given.length
  ? given.map((f) => f.replace(/\\/g, '/'))
  : [...['AGENTS.md', 'README.md', 'CLAUDE.md'].filter((f) => existsSync(f)),
    ...markdownIn('docs'), ...markdownIn('.agents/rules'), ...markdownIn('.claude/skills')]
).filter((f) => !SKIP.has(f));

const looksLikePath = (s) => s.includes('/') && !/[\s<>*{}$|"'`,;()\\]|\.\.\.|…/.test(s)
  && !/^(?:[a-z][a-z0-9+.-]*:|\/|~|@|-|\.\.?$)/i.test(s) && (/\.[A-Za-z0-9]{1,8}$/.test(s) || s.endsWith('/'));

const problems = [];

for (const file of files) {
  if (!existsSync(file)) { problems.push(`${file}  file not found`); continue; }
  const text = readFileSync(file, 'utf8');
  const extraRoots = [...text.matchAll(/<!--\s*check-docs:\s*roots\s+([^>]*?)\s*-->/g)]
    .flatMap((m) => m[1].split(',').map((s) => s.trim()).filter(Boolean));
  const bases = ['.', path.posix.dirname(file), ...extraRoots];
  const found = (target) => bases.some((b) => existsSync(path.posix.join(b, target)));

  let fenced = false;
  text.split('\n').forEach((line, i) => {
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; return; }
    if (fenced || line.includes('check-docs: ignore')) return;

    // [text](target), [text](target "title"), [text](<target with spaces>)
    for (const m of line.matchAll(/\]\(\s*(?:<([^>]+)>|([^)\s]+))(?:\s+"[^"]*")?\s*\)/g)) {
      let target = (m[1] ?? m[2]).split('#')[0].split('?')[0];
      if (!target || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) continue; // anchor only, or a URL
      try { target = decodeURIComponent(target); } catch { /* keep as written */ }
      const ok = target.startsWith('/') ? existsSync(`.${target}`) : found(target);
      if (!ok) problems.push(`${file}:${i + 1}  link to missing ${target}`);
    }

    for (const m of line.matchAll(/`([^`]+)`/g)) {
      const target = m[1].replace(/[:#]L?\d+(?:-L?\d+)?$/, ''); // src/file.ts:42
      if (looksLikePath(target) && !found(target)) problems.push(`${file}:${i + 1}  path not found: ${target}`);
    }
  });
}

if (problems.length) {
  console.error(`\ncheck-docs: ${problems.length} stale reference(s):\n`);
  for (const p of problems) console.error(`  ${p}`);
  console.error(`
Fix it:  update the document to where the file is now (or remove the mention).
Paths under a common folder?  Declare it once in that document: <!-- check-docs: roots apps/web -->
Not a real path?  Add "check-docs: ignore" to that line.
`);
  process.exit(1);
}
console.log(`check-docs: ${files.length} document(s), every referenced path exists`);
