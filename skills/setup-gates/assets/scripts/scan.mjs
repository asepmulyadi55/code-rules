#!/usr/bin/env node
// Security scan of the repository: SAST (Semgrep) and dependencies, config and secrets (Trivy).
// Both run as containers, so the only requirement is Docker (and Node 18+ for this file).
//   node scripts/scan.mjs                 both scanners
//   node scripts/scan.mjs --semgrep-only
//   node scripts/scan.mjs --trivy-only
//
// Fails (exit 1) on any Semgrep finding and on any HIGH/CRITICAL Trivy finding that has a fix.
// Project settings in .scan.json at the repository root (all keys optional):
//   { "semgrep":  ["p/default", "p/secrets", "p/typescript"],
//     "skipDirs": ["**/node_modules", "**/dist"],
//     "severity": "HIGH,CRITICAL" }
// Accepted findings, each with its reason next to it: .semgrepignore (paths), an inline
// `nosemgrep` comment, .trivyignore.yaml. Never a blanket switch-off.
// Managed by the code-rules pack: change settings in .scan.json, not here.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

// Pinned on purpose: a new scanner release must not turn the gate red or green without a
// commit. Raise both now and then; their advisory data still updates on every run.
const SEMGREP = 'semgrep/semgrep:1.185.0';
const TRIVY = 'aquasec/trivy:0.76.2';

const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const args = process.argv.slice(2);
const known = ['--semgrep-only', '--trivy-only'];
const unknown = args.filter((a) => !known.includes(a));
if (unknown.length) {
  console.error(`scan: unknown option ${unknown.join(' ')} (use ${known.join(' or ')})`);
  process.exit(2);
}

let config = {};
const configFile = path.join(root, '.scan.json');
if (existsSync(configFile)) {
  try {
    config = JSON.parse(readFileSync(configFile, 'utf8'));
  } catch (e) {
    console.error(`scan: .scan.json is not valid JSON (${e.message})`);
    process.exit(2);
  }
}
const rulesets = config.semgrep ?? ['p/default', 'p/secrets'];
const skipDirs = config.skipDirs ?? ['**/node_modules', '**/bin', '**/obj', '**/dist', '**/build', '**/.next', '**/.venv', '**/target'];
const severity = config.severity ?? 'HIGH,CRITICAL';

if (spawnSync('docker', ['info'], { stdio: 'ignore' }).status !== 0) {
  console.error('scan: Docker is not running. Start it and run the scan again; nothing was scanned.');
  process.exit(2);
}

// No shell: arguments reach docker as given, on Windows too.
function run(title, dockerArgs) {
  console.log(`\n== ${title}`);
  const result = spawnSync('docker', dockerArgs, { stdio: 'inherit' });
  if (result.error) {
    console.error(`scan: could not start docker (${result.error.message})`);
    return 2;
  }
  return result.status ?? 2;
}

const results = [];

if (!args.includes('--trivy-only')) {
  // --error: findings give exit 1. Paths in .semgrepignore are skipped.
  const status = run(`Semgrep (SAST): ${rulesets.join(', ')}`, [
    'run', '--rm', '-v', `${root}:/src`, '-w', '/src', SEMGREP,
    'semgrep', 'scan', ...rulesets.flatMap((r) => ['--config', r]), '--metrics=off', '--quiet', '--error',
  ]);
  results.push(['Semgrep', status]);
}

if (!args.includes('--semgrep-only')) {
  const ignoreFile = existsSync(path.join(root, '.trivyignore.yaml')) ? ['--ignorefile', '/src/.trivyignore.yaml'] : [];
  const status = run(`Trivy: dependencies, config, secrets (${severity}, fixable)`, [
    'run', '--rm', '-v', `${root}:/src:ro`, '-v', 'trivy-cache:/root/.cache/', TRIVY,
    'fs', '--quiet', '--severity', severity, '--ignore-unfixed', '--exit-code', '1', '--timeout', '20m',
    '--scanners', 'vuln,misconfig,secret', '--skip-dirs', '/src/.git',
    ...skipDirs.flatMap((d) => ['--skip-dirs', d]), ...ignoreFile, '/src',
  ]);
  results.push(['Trivy', status]);
}

console.log('\n== Result');
// Exit 1 is "findings"; anything else non-zero is a scanner that did not run to the end.
for (const [name, status] of results) {
  console.log(`  ${name}: ${status === 0 ? 'passed' : status === 1 ? 'FINDINGS' : `ERROR (exit ${status}), not a clean result`}`);
}
const worst = Math.max(...results.map(([, s]) => s));
if (worst !== 0) {
  console.error('\nscan: failed. Fix each finding, or accept it at its exact place with the reason next to it.');
  process.exit(worst === 1 ? 1 : 2);
}
console.log('\nscan: passed');
