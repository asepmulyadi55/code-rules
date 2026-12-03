#!/usr/bin/env node
// Secret scan for commits and pushes. No dependencies: needs git and Node 18+.
//   node scripts/check-secrets.mjs          staged changes (pre-commit hook)
//   node scripts/check-secrets.mjs --push   commits about to be pushed (pre-push hook, refs on stdin)
//   node scripts/check-secrets.mjs --all    every tracked file (audit, CI)
//
// Precise on purpose (known token shapes, connection strings, secret files), so a hook that
// blocks is believed. The broad search is the job of the scanners in scripts/scan.mjs.
//
// A line that must hold such a value (a test fixture): add "secret-scan: allow" to that line.
// Project settings, all optional, in .secretscan.json at the repository root:
//   { "blockedFiles": [["(^|/)appsettings\\.json$", "real settings file; commit the .example"]],
//     "allowFiles":   ["(^|/)tests/fixtures/dummy\\.pem$"],
//     "skipPaths":    ["(^|/)locales/"] }
// Managed by the code-rules pack: change settings in .secretscan.json, not here.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

// quotePath=false: non-ASCII paths come through as-is instead of "\303\251"-quoted.
const git = (...args) => execFileSync('git', ['-c', 'core.quotePath=false', ...args], { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 });
process.chdir(git('rev-parse', '--show-toplevel').trim());

const ALLOW = 'secret-scan: allow';
const CONFIG_FILE = '.secretscan.json';
let config = {};
if (existsSync(CONFIG_FILE)) {
  try {
    config = JSON.parse(readFileSync(CONFIG_FILE, 'utf8'));
  } catch (e) {
    console.error(`check-secrets: ${CONFIG_FILE} is not valid JSON (${e.message})`);
    process.exit(2);
  }
}
// The patterns come from the repository's own .secretscan.json, written by its developers, not from user input.
// nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp
const toRegex = (source) => new RegExp(source, 'i');
const regexes = (list) => (list ?? []).map(toRegex);

// Never committed, whatever they contain. Templates end in .example / .sample / .template.
const BLOCKED_FILES = [
  [/(^|\/)\.env(?!\.(?:example|sample|template|dist)$)(\.[^/]+)?$/i, '.env file; commit .env.example instead'],
  [/\.(pem|key|pfx|p12|jks|keystore)$/i, 'key or certificate'],
  [/(^|\/)id_(rsa|dsa|ecdsa|ed25519)$/i, 'SSH private key'],
  [/(^|\/)secrets\.json$/i, 'user-secrets file'],
  [/(^|\/)(service-account|serviceaccount)[^/]*\.json$/i, 'cloud service-account key'],
  [/(^|\/)terraform\.tfstate(\.backup)?$/i, 'Terraform state (holds resource secrets)'],
  [/\.tfvars$/i, 'Terraform variables; commit a .tfvars.example instead'],
  [/\.dump$/i, 'database dump'],
  ...(config.blockedFiles ?? []).map(([re, why]) => [toRegex(re), why]),
];
const ALLOW_FILES = regexes(config.allowFiles);
const SKIP_PATHS = regexes(config.skipPaths);

// Empty, <placeholder>, ${VAR}, {expr}, %VAR%, an ALL_CAPS word (USER:PASS@HOST) or an obvious dummy.
const isPlaceholder = (value) => {
  const v = value.trim().replace(/^['"`]+|['"`,;]+$/g, '');
  return /^(?:stub|test|dummy|example|changeme|change-me|placeholder|password|pass|secret|none|null|x+|\*+|\.\.\.|…)?$/i.test(v)
    || /^[A-Z_]+$/.test(v) || /^[<{$%]/.test(v) || v.includes('<');
};

const jwtRole = (token) => {
  try {
    return JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString()).role;
  } catch {
    return undefined;
  }
};

// [name, regex, value group or test, only in paths]. A test returns true when the match is a real secret.
const RULES = [
  ['private key', /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/],
  // Connection-string syntax (`;Password=x`), not code (`user.password = x`).
  ['password in a connection string', /(?:^|[;"'`\s])(?:Password|password|PASSWORD|Pwd|PWD)=([^;"'`\s]+)/, 1],
  ['password in a database or broker URL', /\b(?:postgres(?:ql)?|mysql|mariadb|mongodb(?:\+srv)?|rediss?|amqps?|mssql|sqlserver):\/\/[^:/\s@]*:([^@\s]+)@/i, 1],
  ['secret value in JSON', /"(?:password|pwd|secret|secretkey|secret_key|clientsecret|client_secret|servicerolekey|jwtsecret|apikey|api_key|accesskey|privatekey|private_key)"\s*:\s*"([^"]*)"/i, 1, /\.json$|\.example$/i],
  // KEY=value with no spaces: dotenv, shell, Dockerfile. Code is not matched: neither
  // `API_KEY = os.environ["X"]` (spaces) nor `API_KEY=os.getenv("X")` (a call or an index).
  ['secret in an env assignment', /^\s*(?:export\s+|ENV\s+|ARG\s+)?[A-Z][A-Z0-9_]*(?:PASSWORD|SECRET|TOKEN|_KEY|APIKEY)[A-Z0-9_]*=([^#\s()[\]]+)(?=\s|#|$)/, 1],
  ['secret in YAML', /^\s*-?\s*[A-Z][A-Z0-9_]*(?:PASSWORD|SECRET|TOKEN|_KEY|APIKEY)[A-Z0-9_]*:\s*["']?([^"'\s#]+)/, 1, /\.ya?ml$/i],
  ['registry auth token', /_authToken\s*=\s*(\S+)/, 1],
  ['GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})/],
  ['AWS access key', /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ['Google API key', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['Google OAuth client secret', /GOCSPX-[A-Za-z0-9_-]{20,}/],
  ['Slack token', /\bxox[baprs]-[A-Za-z0-9-]{10,}/],
  ['Stripe live key', /\b[sr]k_live_[A-Za-z0-9]{16,}/],
  ['Anthropic API key', /\bsk-ant-[A-Za-z0-9_-]{20,}/],
  ['OpenAI API key', /\bsk-(?:proj-)?[A-Za-z0-9_-]{40,}/],
  ['npm token', /\bnpm_[A-Za-z0-9]{36}\b/],
  ['SendGrid key', /\bSG\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43}\b/],
  ['Telegram bot token', /\b\d{8,10}:AA[A-Za-z0-9_-]{33}\b/],
  ['Supabase secret key', /sb_secret_[A-Za-z0-9_-]{16,}/],
  ['Supabase service_role JWT', /eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/, (m) => ['service_role', 'supabase_admin'].includes(jwtRole(m[0]))],
  ['Cloudflare Turnstile secret key', /\b0x4AAAAAAA[A-Za-z0-9_-]{22,}/],
];

const findings = [];
const mask = (s) => (s.length <= 6 ? '***' : `${s.slice(0, 4)}…`);

function checkFile(path, where) {
  if (ALLOW_FILES.some((re) => re.test(path))) return;
  for (const [re, why] of BLOCKED_FILES) {
    if (re.test(path)) findings.push(`${where ?? path}  ${why}`);
  }
}

function checkLine(path, lineNo, line, where) {
  if (line.includes(ALLOW)) return;
  if (SKIP_PATHS.some((re) => re.test(path))) return;
  for (const [name, re, test, onlyIn] of RULES) {
    if (onlyIn && !onlyIn.test(path)) continue;
    const m = line.match(re);
    if (!m) continue;
    if (typeof test === 'number' && isPlaceholder(m[test])) continue;
    if (typeof test === 'function' && !test(m)) continue;
    const shown = typeof test === 'number' ? m[test] : m[0];
    findings.push(`${where ?? path}:${lineNo}  ${name}  (${mask(shown)})`);
  }
}

// Unified diff with -U0: file headers, hunk headers, added lines.
function scanDiff(diff) {
  let path = null;
  let lineNo = 0;
  let commit = '';
  for (const raw of diff.split('\n')) {
    const line = raw.replace(/\r$/, '');
    if (line.startsWith('\u0001')) { commit = line.slice(1); continue; }
    if (line.startsWith('+++ ')) {
      path = line === '+++ /dev/null' ? null : line.slice(6);
      if (path) checkFile(path, commit ? `${commit}  ${path}` : path);
      continue;
    }
    const hunk = line.match(/^@@ -\d+(?:,\d+)? \+(\d+)/);
    if (hunk) { lineNo = Number(hunk[1]); continue; }
    if (path && line.startsWith('+')) {
      checkLine(path, lineNo, line.slice(1), commit ? `${commit}  ${path}` : null);
      lineNo++;
    }
  }
}

const DIFF = ['-U0', '--no-color', '--no-ext-diff', '--diff-filter=ACMR'];
const mode = process.argv[2] ?? '--staged';

if (mode === '--all') {
  for (const path of git('ls-files', '-z').split('\0').filter(Boolean)) {
    checkFile(path);
    let text;
    try { text = readFileSync(path); } catch { continue; }
    if (text.subarray(0, 8000).includes(0)) continue; // binary
    text.toString('utf8').split('\n').forEach((l, i) => checkLine(path, i + 1, l.replace(/\r$/, '')));
  }
} else if (mode === '--push') {
  const zero = /^0+$/;
  const refs = readFileSync(0, 'utf8').split('\n').map((l) => l.trim().split(/\s+/)).filter((p) => p.length === 4);
  for (const [, localSha, , remoteSha] of refs) {
    if (zero.test(localSha)) continue; // deleting a remote branch
    let range = [localSha, '--not', '--remotes'];
    if (!zero.test(remoteSha)) {
      try { git('cat-file', '-e', `${remoteSha}^{commit}`); range = [`${remoteSha}..${localSha}`]; } catch { /* unknown remote tip */ }
    }
    scanDiff(git('log', '-p', ...DIFF, '--format=%x01commit %h', ...range));
  }
} else if (mode === '--staged') {
  scanDiff(git('diff', '--cached', ...DIFF));
} else {
  console.error(`check-secrets: unknown option ${mode} (use --push, --all, or nothing for staged changes)`);
  process.exit(2);
}

if (findings.length) {
  const what = mode === '--push' ? 'push' : mode === '--all' ? 'audit' : 'commit';
  console.error(`\ncheck-secrets: ${what} blocked, possible credentials:\n`);
  for (const f of [...new Set(findings)]) console.error(`  ${f}`);
  console.error(`
Fix it:  replace the value with a <placeholder>, keep the file out of git (.gitignore),
         or unstage it: git restore --staged <file>. A pushed secret must be rotated.
Really intended (e.g. a test fixture)?  Add "${ALLOW}" to that line.
`);
  process.exit(1);
}
