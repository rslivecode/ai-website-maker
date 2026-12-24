# Local CI/CD (all checks on the developer's machine; GitHub gets only `main`)

No GitHub Actions and no pull requests. One script runs the whole pipeline locally. A git pre-push hook makes sure it passed before every push, so `main` on GitHub is always green. Production updates from `main` through the host's auto-deploy, or through one deploy script.

The pipeline is built to be **fast while building and complete before launch**. Browser tests (E2E) are by far the slowest step, so they never run during the build phases: each panel phase only writes them. The whole CI, with every browser test, Lighthouse and the load test, runs in the Launch phase, and after a failure only the failed tests run again.

```
every phase:  code + tests → npm run ci:quick after each task (lint, unit + API tests with coverage, build, bundle budget,
              E2E specs load; ~1-3 min, no browser) → commit
Launch only:  npm run ci:launch (once: quick steps + every E2E test + audit + Lighthouse + load test)
              → if it fails: fix ALL reported failures together → npm run ci:failed until green → done (no second ci:launch)
push:         pre-push hook runs ci.mjs --verify: before v1.0.0 it needs ci:quick on this code, after v1.0.0 it needs ci:launch
GitHub main ──(host auto-deploy, or npm run deploy)──▶ production ──▶ npm run smoke -- <url>
```

## Root `package.json` scripts
```json
{
  "scripts": {
    "prepare": "git config core.hooksPath .githooks",
    "dev": "concurrently -n api,web \"npm run dev --prefix api\" \"npm run dev --prefix web\"",
    "ci:quick": "node scripts/ci.mjs --quick",
    "ci:launch": "node scripts/ci.mjs --launch",
    "ci:failed": "node scripts/ci.mjs --failed",
    "e2e": "playwright test --project=desktop --project=mobile",
    "smoke": "node scripts/smoke.mjs",
    "db:migrate": "npm run migrate --prefix api",
    "db:seed": "npm run seed --prefix api"
  }
}
```
A host that doesn't auto-deploy (VPS, cPanel) also gets `"deploy": "node scripts/deploy.mjs"`: the Launch phase adds it (`scripts/deploy.mjs` below).

Adapt the steps to the stack (D- decision), and keep the script names the same:
| Stack | Change |
|---|---|
| Laravel API (TECH-01 = B) | `api` steps become `cd api && php vendor/bin/pint --test` (call PHP tools through `php`: `vendor/bin/…` alone fails in the Windows shell), `php artisan test --parallel` (Laravel creates one database per process, `app_test_test_1`, `app_test_test_2`…, so the test DB user needs CREATE DATABASE permission), `composer audit`; with the coverage gate the API test step is `cd api && php artisan test --parallel --coverage --min=80` (see "Coverage gate"). E2E reset: `php artisan migrate:fresh --seed --force`; run `php artisan schema:dump` once the migrations settle, so the reset stays fast. The API config reads `DB_URL` (and `SANCTUM_STATEFUL_DOMAINS` / CORS for `127.0.0.1:4173` when `APP_ENV=e2e`). |
| Supabase (TECH-01 = C) | no `api/`: `supabase/` holds migrations, RLS policies and edge functions; run `supabase start` locally, `supabase db reset` before tests and in the E2E global setup, and test RLS and RPCs with integration tests through `supabase-js`. There is one local database: don't create `scripts/serve-api.mjs` (the API is the running `supabase start` stack; Playwright, Lighthouse and the load test skip the file when it doesn't exist), set `API` and `HEALTH` in `e2e/support/auth.js` to the local Supabase URL and to an endpoint that answers 200 without a key (for example a small `health` edge function with `verify_jwt = false`), point `TEST_DATABASE_URL` and `E2E_DATABASE_URL` at it, and run the API tests and E2E one after the other (never at the same time), since both reset it; the API test step runs without coverage (there is no service layer: the RLS and RPC tests are the check) |
| No backend (content site) | no `api/` and no `supabase/` folder: `ci.mjs`, `playwright.config.js`, `global-setup.js` and `lighthouserc.cjs` see that and skip the API steps, the database reset, the API server and the load test. Don't create `scripts/serve-api.mjs`, `e2e/load.mjs`, `docker-compose.yml`, the `db:*` scripts or the database variables. `dev` starts only the web app, `ROLES` stays empty, `APP` in `lighthouserc.cjs` is `[]`, and the smoke test and the uptime check use only the page |

## Three databases, never shared
| Database | Used by | Reset |
|---|---|---|
| `app_dev` | `npm run dev` | by hand (`npm run db:migrate`, `npm run db:seed`) |
| `app_test` (`TEST_DATABASE_URL`) | API unit + integration tests | by the test runner (migrations + transactions / per-process DBs) |
| `app_e2e` (`E2E_DATABASE_URL`) | Playwright only, through the API on `:4100` | `migrate:fresh --seed` in the Playwright global setup, on **every** E2E run |

E2E data can never leak into API tests (and the other way round), and every E2E run starts from the same seed, so a leftover from a failed run can't break the next one.

## `scripts/ci.mjs`
Runs the steps in order, stops at the first failing step, and prints a summary table. Playwright reports **every** failing test of the run, not only the first.

| Command | When | What it runs |
|---|---|---|
| `npm run ci:quick` | after every task, in every phase | the quick steps. No browser starts: `playwright test --list` only checks that the specs load |
| `npm run ci:launch` | once, in the Launch phase | the quick steps, every E2E test, audit, Lighthouse, load test |
| `npm run ci:failed` | after `ci:launch` failed | the quick steps (the fix changed code), only the E2E tests that failed or did not get to run (if E2E had passed and a later step failed: the `@smoke` tests), then the steps the failed run did not reach |
| `ci.mjs --verify` | pre-push hook | nothing if this code already passed; before launch it runs the quick steps if needed; after launch it blocks the push until `ci:launch` passed |

There is no plain `npm run ci`. When `ci:failed` passes, the launch CI has passed. Its state is in `.ci-state.json` (git-ignored), so running `npm run e2e -- <spec>` in between doesn't lose the list. `e2e/global-settings.spec.js` runs in every E2E run, because the other projects depend on it: keep it short.
```js
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync } from 'node:fs';
if (existsSync('.env')) process.loadEnvFile('.env');   // Node 22+: the shell doesn't load .env, so load it here
const has = (flag) => process.argv.includes(flag);
const verify = has('--verify'), failedOnly = has('--failed'), full = has('--launch') || failedOnly;   // default and --quick: quick steps
const sh = (cmd, env = process.env) => execSync(cmd, { env, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
const STAMP = '.ci-pass';         // git-ignored: "<tree hash> quick|launch" of the last run that passed
const STATE = '.ci-state.json';   // git-ignored: { rerun } of a launch CI that did not pass; rerun = failed test ids, null = E2E not run yet

// Hash of the working tree exactly as git would commit it (tracked + untracked, .gitignore respected).
function treeHash() {
  const env = { ...process.env, GIT_INDEX_FILE: sh('git rev-parse --git-path ci-index') };
  sh('git add -A', env);
  return sh('git write-tree', env);
}
// Did CI already pass on this code (only docs changed since)? A launch pass also counts as a quick pass.
function passed(target, needLaunch) {
  try {
    const [hash, kind] = readFileSync(STAMP, 'utf8').trim().split(' ');
    if (!/^[0-9a-f]{40,64}$/.test(hash) || (needLaunch && kind !== 'launch')) return false;
    return sh(`git diff --name-only ${hash} ${target}`).split('\n').filter(Boolean)
      .every((f) => f.startsWith('project-docs/') || /^[^/]+\.md$/.test(f));
  } catch { return false; }   // no stamp or an unknown one
}
if (verify) {
  const live = sh('git tag -l "v[0-9]*"') !== '';   // tagged at launch: from then on a push to main can change the live site
  if (passed('HEAD', live)) { console.log('CI already passed on this code (only docs changed since). Push allowed.'); process.exit(0); }
  if (live) { console.error('The site is live: run "npm run ci:launch" before this push.'); process.exit(1); }
}

const hasApi = existsSync('api'), hasDb = hasApi || existsSync('supabase');   // a content site has neither
for (const v of hasDb ? ['TEST_DATABASE_URL', 'E2E_DATABASE_URL'] : []) {
  if (!process.env[v]) { console.error(`${v} is missing in .env. Tests never use the dev or production database.`); process.exit(1); }
}
const tree = treeHash();   // the code this run tests

let state;
if (failedOnly) {
  if (!existsSync(STATE)) { console.error('No failed launch CI to repeat. Run "npm run ci:launch".'); process.exit(1); }
  state = JSON.parse(readFileSync(STATE, 'utf8'));
} else if (full) {
  state = { rerun: null };
  writeFileSync(STATE, JSON.stringify(state));
}
function e2eCommand() {
  if (!state.rerun) return 'npx playwright test';
  if (!state.rerun.length) return 'npx playwright test --grep "@smoke"';   // E2E had passed, a later step failed
  // e2e/support/ci-reporter.js saved these ids; Playwright reads them from its last-run file.
  mkdirSync('test-results', { recursive: true });
  writeFileSync('test-results/.last-run.json', JSON.stringify({ status: 'failed', failedTests: state.rerun }));
  return 'npx playwright test --last-failed';
}
// DATABASE_URL for a Node API, DB_URL for Laravel: without it, php artisan test would fall back to api/.env (app_dev).
const test = { ...process.env, NODE_ENV: 'test', DATABASE_URL: process.env.TEST_DATABASE_URL, DB_URL: process.env.TEST_DATABASE_URL };
// Never build with NODE_ENV=test: React would ship its development build. The build talks to the E2E API.
const build = { ...process.env, NODE_ENV: 'production', VITE_API_URL: 'http://127.0.0.1:4100' };
const e2e = { ...process.env, E2E_PREVIEW: '1' };   // E2E runs against the production build just made
// The API tests run with the coverage gate (service layer >= 80%, quality-bar.md). Setup: "Coverage gate".
// The gate starts with the first service file: with nothing to measure (P01), PHPUnit's --min fails every run.
const services = existsSync('api/artisan') ? 'api/app/Services' : 'api/src/services';
const hasServices = existsSync(services) && readdirSync(services, { recursive: true }).some((f) => /\.(php|[jt]s)$/.test(f));
const apiTests = hasServices ? 'npm run coverage --prefix api' : 'npm test --prefix api';
const steps = [
  ['lint', `npm run lint --prefix web${hasApi ? ' && npm run lint --prefix api' : ''}`, test],
  ...(hasApi ? [[hasServices ? 'unit + integration + coverage (api)' : 'unit + integration (api)', apiTests, test]] : []),
  ['unit (web)', 'npm test --prefix web', test],
  ['build (web)', 'npm run build --prefix web', build],
  ['bundle budget', 'node scripts/bundle-budget.mjs', process.env],
  ['e2e specs load (no browser)', 'npx playwright test --list', process.env],
  ...(full ? [
    ['e2e + axe (desktop + mobile)', e2eCommand(), e2e],
    ['audit', ['', ' --prefix web', ...(hasApi ? [' --prefix api'] : [])].map((p) => `npm audit --audit-level=high${p}`).join(' && '), test],   // '' = the root tools
    ['lighthouse', 'npx @lhci/cli autorun', test],
    ...(hasDb ? [['load test', 'node e2e/load.mjs', test]] : []),
  ] : []),
];
const results = [];
for (const [name, cmd, env] of steps) {
  const t = Date.now();
  const stdio = cmd.endsWith('--list') ? ['ignore', 'pipe', 'inherit'] : 'inherit';   // the list itself is only noise
  try { execSync(cmd, { stdio, env }); results.push([name, 'PASS', Date.now() - t]); }
  catch (e) { if (e.stdout) console.log(String(e.stdout)); results.push([name, 'FAIL', Date.now() - t]); break; }
}
console.table(results.map(([step, result, ms]) => ({ step, result, seconds: (ms / 1000).toFixed(1) })));
const failed = results.find((r) => r[1] === 'FAIL');
if (failed?.[0].startsWith('e2e + axe')) {
  console.log('\nE2E failed. Read the WHOLE list above (or npx playwright show-report), group the failures by cause, fix them all,');
  console.log('check a fix with "npm run e2e -- <spec>".');
}
if (failed && full) console.log('\nAfter the fixes run "npm run ci:failed" until it passes. Do not run ci:launch again.');
if (!failed) {
  if (full || !passed(tree, true)) writeFileSync(STAMP, `${tree} ${full ? 'launch' : 'quick'}`);   // a quick pass never replaces a launch pass on the same code
  if (full) rmSync(STATE, { force: true });
}
process.exit(failed ? 1 : 0);
```

## `scripts/bundle-budget.mjs`
Runs in `ci:quick`, so an oversized bundle shows up in the task that caused it, not at the end of the phase.
```js
// Initial JS (entry + modulepreload chunks of web/dist/index.html) ≤ 200 KB gzip; every lazy chunk ≤ 250 KB gzip.
import { readFileSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
const dist = 'web/dist', INITIAL = 200, CHUNK = 250;
const kb = (f) => gzipSync(readFileSync(`${dist}/${f}`)).length / 1024;
const html = readFileSync(`${dist}/index.html`, 'utf8');
const initial = [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.js)"/g)].map((m) => m[1]);
const total = initial.reduce((sum, f) => sum + kb(f), 0);
const big = readdirSync(`${dist}/assets`).filter((f) => f.endsWith('.js') && !initial.includes(`assets/${f}`) && kb(`assets/${f}`) > CHUNK);
console.log(`initial JS ${total.toFixed(1)} KB gzip (budget ${INITIAL} KB)`);
big.forEach((f) => console.log(`lazy chunk ${f} is over ${CHUNK} KB gzip`));
if (total > INITIAL || big.length) {
  console.log('Over budget: lazy-load the panel, route or heavy library (React.lazy + import()). Never raise the budget without a D- decision.');
  process.exit(1);
}
```
The budget holds because P01 sets it up that way: every logged-in panel layout is loaded with `React.lazy`, and heavy libraries (recharts, editors, maps) are imported only inside lazy routes. The public panel stays in the main chunk so pre-rendering works.

## Coverage gate (in `ci:quick`)
Service-layer line coverage ≥ 80% (`quality-bar.md`) is a CI check, not a hope. `ci:quick` runs the API tests once with coverage (no second run), so a missing test shows up in the task that caused it. Until the first service file exists they run without it (P01 has none: PHPUnit's `--min` fails when there is nothing to measure). It measures the service layer only (the business rules), not controllers or config.
- Node API: `@vitest/coverage-v8`, a `"coverage": "vitest run --coverage"` script in `api/package.json`, and in `api/vitest.config.js`: `coverage: { provider: 'v8', include: ['src/services/**'], thresholds: { lines: 80 } }`.
- Laravel: the PCOV extension (`php -m` lists `pcov`; Xdebug with `XDEBUG_MODE=coverage` also works, but slower), `phpunit.xml` with `<source><include><directory>app/Services</directory></include></source>`, and `php artisan test --parallel --coverage --min=80` as the API test step. Tested: 33% coverage fails the step, 100% passes, in the same time as a run without coverage. Keep at least one test in `tests/Unit` (or remove that suite from `phpunit.xml`): an empty suite makes a parallel coverage run crash.
Never lower the threshold or widen the exclude list to make it pass: write the missing tests.

## `.githooks/pre-push`
```sh
#!/bin/sh
branch=$(git rev-parse --abbrev-ref HEAD)
if [ "$branch" != "main" ]; then echo "Only main is pushed in this project."; exit 1; fi
node scripts/ci.mjs --verify || { echo "Local CI failed: push blocked."; exit 1; }
```
Make it executable (`git update-index --chmod=+x .githooks/pre-push`). `npm install` runs `prepare`, which activates the hook. `--verify` lets the push through when CI passed on exactly the code being pushed (a later commit that changes only `project-docs/` or root `*.md` files is allowed). Before launch `ci:quick` is enough, and the hook runs it itself if the code changed since. Once a `v*` tag exists the site is live and a push can change it, so the hook asks for `npm run ci:launch`.

`.gitattributes` in the project root contains `* text=auto eol=lf`. Without it, Git on Windows can check the hook out with CRLF line endings, and `sh` then fails on it with a syntax error.

## `scripts/serve-api.mjs` (the E2E API on `:4100`, started by Playwright)
```js
// API for E2E on 127.0.0.1:4100 against app_e2e. Node API: one process.
// Laravel: PHP's built-in server answers one request at a time (PHP_CLI_SERVER_WORKERS doesn't work on Windows),
// so it runs a pool of PHP servers (with OPcache) behind a small proxy, and parallel Playwright workers don't queue.
import { spawn, execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { cpus } from 'node:os';
import http from 'node:http';
if (existsSync('.env')) process.loadEnvFile('.env');
const PORT = 4100, DB = process.env.E2E_DATABASE_URL;
const kids = [];
const run = (cmd, args, env, cwd = 'api', stdio = 'inherit') => {
  const c = spawn(cmd, args, { cwd, stdio, shell: process.platform === 'win32', env: { ...process.env, ...env } });
  kids.push(c); return c;
};
// Stopping this script stops its servers too (on Linux/macOS a SIGTERM to this process alone would leave them on their ports).
const stopAll = () => kids.forEach((c) => { try { c.kill('SIGTERM'); } catch { /* already gone */ } });
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { stopAll(); process.exit(0); });
process.on('exit', stopAll);
if (!existsSync('api/artisan')) {
  run('npm', ['run', 'start'], { PORT: String(PORT), NODE_ENV: 'test', APP_ENV: 'e2e', DATABASE_URL: DB });
} else {
  const n = Math.min(8, Math.max(2, cpus().length - 1));
  const ports = Array.from({ length: n }, (_, i) => PORT + 1 + i);
  // Laravel's router file finds index.php through getcwd(), so each server runs inside api/public (as artisan serve does).
  // OPcache, as in production: without it every request recompiles Laravel (about 200 ms instead of about 20 ms on Windows).
  const loaded = execSync('php -r "echo extension_loaded(\'Zend OPcache\') ? 1 : 0;"').toString().trim() === '1';
  const opcache = [...(loaded ? [] : ['-d', 'zend_extension=opcache']), '-d', 'opcache.enable_cli=1'];
  const router = '../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php';
  ports.forEach((p) => {
    const php = run('php', [...opcache, '-S', `127.0.0.1:${p}`, '-t', '.', router], { APP_ENV: 'e2e', DB_URL: DB, DATABASE_URL: DB }, 'api/public', ['ignore', 'ignore', 'pipe']);
    // Print PHP errors only: the per-request access lines would bury the test results.
    php.stderr.on('data', (d) => String(d).split('\n').filter((l) => l && !/ (Accepted|Closing)$|\]: \w+ \//.test(l)).forEach((l) => console.error(l)));
  });
  // Each PHP server handles one connection at a time: no keep-alive (an idle kept-alive socket would block it),
  // and each request goes to the least busy server.
  const agent = new http.Agent({ keepAlive: false });
  const busy = new Map(ports.map((p) => [p, 0]));
  http.createServer((req, res) => {
    const port = [...busy].sort((a, b) => a[1] - b[1])[0][0];
    busy.set(port, busy.get(port) + 1);
    let released = false;   // once per request, also when the client aborts mid-response
    const done = () => { if (!released) { released = true; busy.set(port, busy.get(port) - 1); } };
    res.on('close', done);
    const up = http.request({ host: '127.0.0.1', port, path: req.url, method: req.method, headers: req.headers, agent },
      (r) => {
        const { connection, 'keep-alive': _k, ...headers } = r.headers;   // hop-by-hop: PHP's "Connection: close" must not close the client socket
        res.writeHead(r.statusCode, headers); r.pipe(res); r.on('end', done);
      });
    up.on('error', () => { done(); if (!res.headersSent) res.writeHead(502); res.end(); });   // Playwright keeps waiting until /health answers 200
    req.pipe(up);
  }).listen(PORT, '127.0.0.1');
}
// "API ready" once /health answers 200: Lighthouse (startServerReadyPattern) and load.mjs wait for this line.
for (let ok = false; !ok; await new Promise((r) => setTimeout(r, 300))) {
  ok = await fetch(`http://127.0.0.1:${PORT}/api/v1/health`).then((r) => r.ok, () => false);
}
console.log(`API ready on :${PORT}`);
```
The proxy rules were found by measurement: without OPcache a Laravel request took about 200 ms on Windows (about 20 ms with it), and forwarding PHP's `Connection: close` to the client made every response reopen its connection (p50 1.7 s at one connection; 32 ms after the fix). In `APP_ENV=e2e` the API sends mail to the log/array driver, allows CORS from `http://127.0.0.1:4173`, and keeps every rate limit on (limits are keyed by IP + account, so parallel tests with unique emails don't hit each other's limits).

## `playwright.config.js`
```js
import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';
if (existsSync('.env')) process.loadEnvFile('.env');
const preview = !!process.env.E2E_PREVIEW;   // ci.mjs: production build. npm run e2e: Vite dev server, no build needed.
const ignore = [/global-settings\.spec/];
// Every test runs in exactly one project: @mobile tests on the phone viewport only, all others on desktop only.
export default defineConfig({
  testDir: 'e2e',
  globalSetup: './e2e/global-setup.js',
  fullyParallel: true,
  workers: '50%',
  retries: 0,                      // a flaky test is a bug in the test or the app: fix it, never retry it away
  forbidOnly: true,
  timeout: 30_000,
  expect: { timeout: 10_000 },     // under parallel load a toast or a reload can take more than 5 s
  // actionTimeout: a wrong locator fails in 10 s instead of hanging for the whole 30 s test timeout.
  // ci-reporter saves the failed tests for "npm run ci:failed"; only the launch CI uses it.
  reporter: [['list'], ['html', { open: 'never' }], ...(preview ? [['./e2e/support/ci-reporter.js']] : [])],
  use: { baseURL: 'http://127.0.0.1:4173', actionTimeout: 10_000, navigationTimeout: 15_000, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    // Specs that change a site-wide setting run first, alone and in order, and restore the setting in finally.
    { name: 'global', testMatch: /global-settings\.spec/, use: devices['Desktop Chrome'] },
    { name: 'desktop', testIgnore: ignore, grepInvert: /@mobile/, dependencies: ['global'], use: devices['Desktop Chrome'] },
    // Mobile: what depends on the viewport, i.e. the responsive spec of each panel + every FLOW happy path.
    { name: 'mobile', testIgnore: ignore, grep: /@mobile/, dependencies: ['global'], use: devices['Pixel 7'] },
  ],
  webServer: [
    // No serve-api.mjs: a content site, or Supabase (already running).
    ...(existsSync('scripts/serve-api.mjs') ? [{ command: 'node scripts/serve-api.mjs', url: 'http://127.0.0.1:4100/api/v1/health', timeout: 120_000 }] : []),
    {
      command: `npm run ${preview ? 'preview' : 'dev'} --prefix web -- --host 127.0.0.1 --port 4173 --strictPort`,
      url: 'http://127.0.0.1:4173', timeout: 120_000, env: { VITE_API_URL: 'http://127.0.0.1:4100' },
    },
  ],
});
```
Ports 4100 and 4173 are used only by E2E, so a running `npm run dev` (app_dev) is never reused by tests.

## E2E support files
- `e2e/global-setup.js` runs once per Playwright run (after the servers are up, and also for `npm run e2e -- <spec>` and `ci:failed`): it resets `app_e2e` and saves one signed-in session per seed role in `e2e/.auth/<role>.json` (git-ignored). Tests use `test.use({ storageState: 'e2e/.auth/<role>.json' })` instead of signing in through the UI.
```js
// Fresh app_e2e with seed data, then one saved session per seed role (local-ci.md "E2E support files").
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

// One entry per seed role (backend P0x seeds <role>@example.test with SEED_PASSWORD). Adapt labels to doc 07 copy.
// P01 has no sign-in form and no users yet: ROLES stays empty until the panel phase that builds /login adds the entries.
const ROLES = [
  // { role: 'admin', email: 'admin@example.test', home: '**/admin' },
  // { role: 'member', email: 'member@example.test', home: '**/app' },
];

export default async function globalSetup() {
  const db = process.env.E2E_DATABASE_URL;
  if (existsSync('api')) {
    execSync(existsSync('api/artisan') ? 'php artisan migrate:fresh --seed --force' : 'npm run db:reset', {
      cwd: 'api', stdio: 'inherit', env: { ...process.env, APP_ENV: 'e2e', DATABASE_URL: db, DB_URL: db },
    });
  } else if (existsSync('supabase')) execSync('npx supabase db reset', { stdio: 'inherit' });
  mkdirSync('e2e/.auth', { recursive: true });
  const browser = await chromium.launch();
  for (const { role, email, home } of ROLES) {
    const page = await browser.newPage({ baseURL: 'http://127.0.0.1:4173' });
    await page.goto('/login');
    await page.getByLabel('Email', { exact: true }).fill(email);
    await page.getByLabel('Password', { exact: true }).fill(process.env.SEED_PASSWORD);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await page.waitForURL(home);
    await page.context().storageState({ path: `e2e/.auth/${role}.json` });
    await page.close();
  }
  await browser.close();
}
```
- `e2e/support/auth.js`: the auth a request outside the browser (the `api` fixture, the load test) sends for a saved session. Token auth and cookie/session auth (Laravel Sanctum SPA: Origin + `X-XSRF-TOKEN`) both work; tested with both.
```js
import { readFileSync, existsSync } from 'node:fs';
export const WEB = 'http://127.0.0.1:4173';
export const API = 'http://127.0.0.1:4100';
export const HEALTH = `${API}/api/v1/health`;
// Auth for a request made outside the browser (api fixture, load test) on behalf of a saved session, sent the way
// the web client sends it: bearer token (localStorage 'token'), or session cookies with the web app's Origin and
// the X-XSRF-TOKEN header from the XSRF-TOKEN cookie (cookie/session auth such as Laravel Sanctum SPA).
export function authFor(storageState) {
  if (typeof storageState === 'string' && !existsSync(storageState)) throw new Error(`${storageState} is missing: run npm run e2e first`);
  const state = typeof storageState === 'string' ? JSON.parse(readFileSync(storageState, 'utf8')) : storageState;
  const token = state?.origins?.flatMap((o) => o.localStorage).find((i) => i.name === 'token')?.value;
  const xsrf = state?.cookies?.find((c) => c.name === 'XSRF-TOKEN')?.value;
  const headers = {
    Accept: 'application/json',
    Origin: WEB,
    Referer: `${WEB}/`,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(xsrf ? { 'X-XSRF-TOKEN': decodeURIComponent(xsrf) } : {}),
  };
  const cookie = (state?.cookies ?? []).map((c) => `${c.name}=${c.value}`).join('; ');
  return { state, headers, cookie };
}
```
- `e2e/support/ci-reporter.js`: saves what `npm run ci:failed` must run again. A test that did not get to run (its `global` dependency failed, or the run was interrupted) counts as failed, so it can't be skipped silently.
```js
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
const STATE = '.ci-state.json';   // written by scripts/ci.mjs
export default class CiReporter {
  onBegin(_config, suite) { this.suite = suite; }
  onEnd() {
    if (!existsSync(STATE)) return;
    const notRun = (t) => !t.results.length || (t.outcome() === 'skipped' && t.expectedStatus !== 'skipped');
    const tests = this.suite.allTests();
    if (!tests.length) return;   // nothing started (config or syntax error): keep the previous list
    const rerun = tests.filter((t) => !t.ok() || notRun(t)).map((t) => t.id);
    writeFileSync(STATE, JSON.stringify({ ...JSON.parse(readFileSync(STATE, 'utf8')), rerun }));
  }
}
```
- `e2e/support/test.js`, imported by every spec instead of `@playwright/test`. Fixtures: `unique`, `api`, `cleanup`, and a `page` that fails the test on any console error or uncaught exception:
```js
import { test as base, expect } from '@playwright/test';
import { authFor, API } from './auth.js';
let n = 0;
export const test = base.extend({
  // Console errors this test produces on purpose, e.g. test.use({ allowedConsoleErrors: [/Invalid token/] }).
  allowedConsoleErrors: [[], { option: true }],
  // 0 console errors on every route (quality-bar.md): a console error or an uncaught page error fails the test.
  // "Failed to load resource" is the browser's log of a 4xx/5xx response: validation and 403 tests cause it on purpose,
  // and the API tests check the status codes, so it is ignored.
  page: async ({ page, allowedConsoleErrors }, use) => {
    const errors = [];
    const ignored = (text) => /Failed to load resource/.test(text) || allowedConsoleErrors.some((re) => re.test(text));
    page.on('console', (m) => { if (m.type() === 'error' && !ignored(m.text())) errors.push(`console: ${m.text()}`); });
    page.on('pageerror', (e) => errors.push(`uncaught: ${e.message}`));
    await use(page);
    expect(errors, 'console errors on the page').toEqual([]);
  },
  // A value no other test, worker or seed row uses. unique.digits(16) for format-bound values (an ID like ca-pub-…).
  unique: async ({}, use, info) => {
    const id = `${info.workerIndex}${Date.now().toString(36)}${(n++).toString(36)}`;
    const unique = (prefix = 't') => `${prefix}-${id}`;
    unique.email = (prefix = 'user') => `${prefix}+${id}@example.test`;
    unique.digits = (len = 16) => `${Date.now()}${String(info.workerIndex).padStart(2, '0')}${String(n++).padStart(3, '0')}`.slice(-len);
    await use(unique);
  },
  // API context for the SAME user as the page (test.use({ storageState })), with the same auth as the web client
  // (support/auth.js). Create preconditions and clean up here, not by clicking through the UI.
  api: async ({ playwright, storageState }, use) => {
    const { state, headers } = authFor(storageState);
    const api = await playwright.request.newContext({ baseURL: API, storageState: state, extraHTTPHeaders: headers });
    await use(api);
    await api.dispose();
  },
  // cleanup(fn) registers a teardown that runs even when the test fails (last registered runs first).
  // It depends on api, so the api context is still open while the teardowns run. A teardown that throws or
  // returns a non-2xx response fails the test: leftover data must never pass silently.
  cleanup: async ({ api }, use) => {
    const fns = [];
    await use((fn) => fns.push(fn));
    const errors = [];
    for (const fn of fns.reverse()) {
      try {
        const res = await fn();
        if (res && typeof res.ok === 'function' && !res.ok()) errors.push(`${res.url()} → ${res.status()}`);
      } catch (e) { errors.push(e.message); }
    }
    if (errors.length) throw new Error(`cleanup failed, data left behind: ${errors.join('; ')}`);
  },
});
export { expect };
```

- `e2e/support/responsive.js`: the check every route gets once, in its panel's `responsive-<panel>.spec.js`: no horizontal scroll at 1280, 768 and 375 px, then axe (contrast included) in light and in dark mode. It loads the page once.
```js
import { AxeBuilder } from '@axe-core/playwright';
import { expect } from './test.js';
// ready: a locator that is visible only when the screen's data has loaded, so the skeleton isn't what gets checked.
export async function checkRoute(page, route, ready = page.getByRole('heading', { level: 1 })) {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });   // axe misreads colours in the middle of a fade
  await page.goto(route);
  await expect(ready).toBeVisible();
  for (const width of [1280, 768, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
      { message: `${route} scrolls sideways at ${width} px` }).toBeLessThanOrEqual(0);
  }
  for (const theme of ['light', 'dark']) {
    await page.evaluate((dark) => document.documentElement.classList.toggle('dark', dark), theme === 'dark');
    const { violations } = await new AxeBuilder({ page }).analyze();
    const bad = violations.filter((v) => ['serious', 'critical'].includes(v.impact))
      .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
    expect(bad, `${route} accessibility in ${theme} mode`).toEqual([]);
  }
}
```

## Rules for every E2E test (fast and deterministic)
- **Own data.** A test that writes creates its own records with `unique()` values (never a hard-coded value that another test or the seed also uses, never a "placeholder" like `ca-pub-1234…`) and registers their removal with `cleanup()`. Seed rows are read-only.
- **Shared sessions stay valid.** A test that signs out, changes a password, role or profile, or deletes an account uses a user it created itself, never a seed user's saved session.
- **Site-wide settings** (plans, ads, maintenance mode, feature flags, limits like "Max 20 MB") change only in `e2e/global-settings.spec.js`, which runs first and alone (`test.describe.configure({ mode: 'serial' })`) and restores every value in `finally`.
- **Setup through the API, assert through the UI.** Only the steps the test verifies are clicked; preconditions come from the `api` fixture, which acts as the same user as the page (its `storageState`), so ownership checks pass for cleanup too. `cleanup(() => api.delete(...))` returns the response: a non-2xx teardown fails the test.
- **Locators:** `getByRole` / `getByLabel` with `{ exact: true }`, scoped to the region (`page.getByRole('dialog')`, a table row). No CSS classes, `nth()` or text that also appears elsewhere on the page.
- **Waiting:** only web-first assertions (`await expect(locator).toBeVisible()`, `toHaveText`, `toHaveURL`). Never `waitForTimeout`, never `if (await x.isVisible())`. After a save, wait for the response (`const saved = page.waitForResponse(...)` before the click, `await saved` after), then assert the resulting state (the row, the new value), not only the toast. For eventual results (queued email, job) use `await expect(async () => { … }).toPass({ timeout: 15_000 })`.
- **Focus:** use `fill()` for inputs. A keyboard-only test checks `await expect(el).toBeFocused()` before it presses keys.
- **Keyboard:** every primary FLOW has one desktop test that finishes it with `page.keyboard` only (Tab, Enter, Space, arrows, Escape; no `click()`).
- **Clean console.** The `page` fixture fails a test on any console error or uncaught exception. Fix the cause. Only a deliberate error is allowed, with `test.use({ allowedConsoleErrors: [/message/] })` in that spec.
- **Tags:** every FLOW happy path and each panel's `e2e/responsive-<panel>.spec.js` (one test per route that calls `checkRoute()`, plus one test that opens the mobile navigation) get `{ tag: '@mobile' }` and run on the phone viewport only. Everything else (validation, permission, CRUD) runs on desktop only. No test runs in both.
- **`@smoke`:** exactly one test per panel, its main flow (a FLOW happy path: `{ tag: ['@mobile', '@smoke'] }`), gets `@smoke`. `ci:failed` runs only these when E2E had already passed and a later step (audit, Lighthouse, load test) needed a code fix. P01 tags the panel shell tests; the panel phase moves the tag to the panel's main flow.
- **Written in the panel phase, run in the Launch phase.** The agent that builds a screen knows it best, so it writes the specs with it, but doesn't run them. That makes these rules more important, not less: a careless spec costs time in the Launch phase. When a later phase changes a screen or an API response, it also updates the specs that cover it.
- **While a failed run is open,** don't rename or delete its failed tests: `ci:failed` finds them by their title and file.
- **Timing failures** (Launch phase): fix the wait, never raise a timeout blindly, and prove that one spec with `npm run e2e -- <spec> --repeat-each=3`. Don't repeat specs that didn't fail.
- **Speed target:** the E2E step of `npm run ci:launch` stays under about 15 minutes. If it grows past that, open the HTML report, sort by duration, and move slow UI setup to the `api` fixture.

## `playwright` essentials (kept from the plan)
- Every spec file is named after its FLOW (`e2e/flow-003-book-tutor.spec.js`). Test names start with the TC ID.
- `@axe-core/playwright` on every route a phase builds, through `checkRoute()`: fail on `serious` and `critical` violations.

## `lighthouserc.cjs` (created in P01; each panel phase adds its routes)
Needs `@lhci/cli` and `puppeteer` (install with `PUPPETEER_SKIP_DOWNLOAD=1`: Lighthouse uses the Chromium Playwright already installed, so no separate Chrome is needed). It runs on the build from the CI build step and on the `app_e2e` data of the last E2E run: on its own, run `npm run ci:quick` (its build talks to the E2E API) and `npm run e2e -- <one spec>` (it resets and seeds the database) first. Runs only in `npm run ci:launch`; to re-check one page after a fix in the Launch phase, run `npx @lhci/cli autorun`.
```js
// Lighthouse CI as described in local-ci.md: API on :4100 (app_e2e) + vite preview on :4173 (the CI build).
// Each panel phase adds its key routes here.
if (require('node:fs').existsSync('.env')) process.loadEnvFile('.env');   // SEED_PASSWORD for the login script when run on its own
const PUBLIC = ['http://127.0.0.1:4173/', 'http://127.0.0.1:4173/login'];
const APP = ['http://127.0.0.1:4173/app'];
const WEB = 'npm run preview --prefix web -- --host 127.0.0.1 --port 4173 --strictPort';
const ownApi = require('node:fs').existsSync('scripts/serve-api.mjs');   // no: a content site, or Supabase (already running)
module.exports = {
  ci: {
    collect: {
      startServerCommand: ownApi ? `npx concurrently -k -n api,web "node scripts/serve-api.mjs" "${WEB}"` : WEB,
      startServerReadyPattern: ownApi ? 'API ready' : 'Local',   // printed by serve-api.mjs (vite preview is up long before it), or by vite preview
      url: [...PUBLIC, ...APP],
      puppeteerScript: './e2e/lighthouse-login.cjs',
      settings: { disableStorageReset: true },   // keep the session the login script created (a token in localStorage, or cookies)
      numberOfRuns: 1,
      chromePath: require('@playwright/test').chromium.executablePath(),   // the Chromium Playwright already installed
    },
    assert: {
      assertMatrix: [
        { matchingUrlPattern: '^http://127.0.0.1:4173/(login)?$', assertions: {
          'categories:performance': ['error', { minScore: 0.9 }], 'categories:accessibility': ['error', { minScore: 0.95 }],
          'categories:best-practices': ['error', { minScore: 0.9 }], 'categories:seo': ['error', { minScore: 0.9 }] } },
        { matchingUrlPattern: '^http://127.0.0.1:4173/app', assertions: {
          'categories:performance': ['error', { minScore: 0.85 }], 'categories:accessibility': ['error', { minScore: 0.95 }] } },
      ],
    },
    upload: { target: 'filesystem', outputDir: '.lighthouseci/reports' },
  },
};
```
`e2e/lighthouse-login.cjs` signs in before a logged-in route (adapt the selectors and the role to the project):
```js
// Signs in as a seed user before Lighthouse opens a logged-in route (one role per logged-in panel; match the URL prefix).
module.exports = async (browser, { url }) => {
  if (!url.includes('/app')) return;
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:4173/login');
  await page.type('input[type=email]', 'member@example.test');
  await page.type('input[type=password]', process.env.SEED_PASSWORD);
  await Promise.all([page.waitForNavigation(), page.click('form [type=submit], form button:not([type])')]);   // the form's submit button, not the password field's show/hide button
  await page.close();
};
```
`numberOfRuns: 1` keeps it fast; set 3 (the median counts) only if a score sits right at its limit. Assertions follow `quality-bar.md`; a missing meta description or `robots.txt` fails SEO, so the public panel must add both.

## `e2e/load.mjs` (Launch phase, in `ci:launch`)
Starts the E2E API itself (no Playwright server runs at this point), waits for `/health`, measures every endpoint of the performance NFRs, and always stops the server. autocannon reports p90 and p97.5 but no p95, so the script records each response time and computes p95 itself. It signs in with the session the E2E run saved (`e2e/.auth/member.json`), so `ci:launch` runs E2E first. Replace the three example endpoints with the project's NFR endpoints and targets (`quality-bar.md`: reads < 500 ms, writes < 800 ms).
```js
// Load test (Launch phase, in ci:launch): starts the E2E API itself, measures p95 per endpoint, always stops the server.
// autocannon reports p90/p97.5 but no p95, so the script records every response time and computes p95 itself.
import { spawn, execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import autocannon from 'autocannon';
import { authFor, API, HEALTH } from './support/auth.js';
if (existsSync('.env')) process.loadEnvFile('.env');
// Concurrent connections without think time, from TECH-08: A (< 1k users) 10 · B (1k–10k) 25 · C (10k+) 50.
const CONNECTIONS = 10, DURATION = 20;

const server = existsSync('scripts/serve-api.mjs') ? spawn('node', ['scripts/serve-api.mjs'], { stdio: 'inherit' }) : null;   // Supabase is already running
const stop = () => {
  if (!server) return;
  if (process.platform === 'win32') { try { execSync(`taskkill /pid ${server.pid} /T /F`, { stdio: 'ignore' }); } catch {} }
  else server.kill('SIGTERM');
};
async function waitForHealth(ms = 60_000) {
  for (const end = Date.now() + ms; Date.now() < end; await new Promise((r) => setTimeout(r, 500))) {
    try { if ((await fetch(HEALTH)).ok) return; } catch {}
  }
  throw new Error('API did not become healthy');
}
const p95 = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.ceil(s.length * 0.95) - 1] ?? Infinity; };
function run(name, opts, targetMs) {
  return new Promise((resolve, reject) => {
    const times = []; let errors = 0;
    const inst = autocannon({ connections: CONNECTIONS, duration: DURATION, ...opts }, (err, res) => {
      if (err) return reject(err);
      // Timed-out and refused requests fire no 'response' event: count them from the result, or a hanging API would pass.
      errors += res.errors;
      const value = p95(times);
      resolve({ endpoint: name, requests: times.length, failed: errors, p95_ms: Math.round(value), target_ms: targetMs, result: value < targetMs && errors === 0 ? 'PASS' : 'FAIL' });
    });
    inst.on('response', (_c, status, _b, ms) => { times.push(ms); if (status >= 300) errors++; });
  });
}

let failed = true;
try {
  await waitForHealth();
  // Same signed-in seed session the E2E run saved (npm run ci:launch runs E2E first), same auth as the web client.
  // Use the seed role that calls these endpoints (one of the ROLES in e2e/global-setup.js).
  const { headers, cookie } = authFor('e2e/.auth/member.json');
  const auth = { ...headers, 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) };
  let n = 0;
  const rows = [
    await run('GET /api/v1/settings', { url: `${API}/api/v1/settings` }, 500),
    await run('GET /api/v1/notes', { url: `${API}/api/v1/notes`, headers: auth }, 500),
    await run('POST /api/v1/notes', {
      url: `${API}/api/v1/notes`, method: 'POST', headers: auth,
      setupClient: (c) => c.setBody(JSON.stringify({ title: `load-${process.pid}-${Date.now()}-${n++}`, body: 'x' })),
      requests: [{ setupRequest: (req) => ({ ...req, body: JSON.stringify({ title: `load-${process.pid}-${Date.now()}-${n++}`, body: 'x' }) }) }],
    }, 800),
  ];
  console.table(rows);
  failed = rows.some((r) => r.result === 'FAIL');
} catch (e) { console.error(e); } finally { stop(); }
process.exit(failed ? 1 : 0);
```
If a target is missed, look for the cause first (slow query, N+1, missing index, work that belongs in a queue). On a Windows machine the Laravel pool has at most 8 PHP workers, so with TECH-08 = C the local run can miss a target only because of concurrency: then record the numbers in the launch report as a NO-GO risk and re-run against the production host after the deploy approval. Never lower a target or the connection count to make it pass. Rate limits stay on in `APP_ENV=e2e`, so every measured endpoint must allow the TECH-08 load from one user: an endpoint whose production limit is lower (sign-in, password reset, OTP) stays out of `load.mjs` and has its own API test for the 429. The rows the POST endpoints create stay in `app_e2e` until the next E2E run resets it.

## `scripts/smoke.mjs <url>`
`fetch(<url>)` → 200 and the page contains the brand name. `fetch(<api url>/api/v1/health)` → 200. Exit 1 on any failure.

## `scripts/deploy.mjs` (only for a host without auto-deploy: VPS, shared cPanel; created in the Launch phase)
Runs on the Owner's machine, only after the Owner approved the production deploy. `.env` holds `DEPLOY_SSH` (`user@host`), `DEPLOY_PATH` (the project folder on the server, with `git` and the `.env` of production already set up by the Owner), `DEPLOY_URL` (the site), `DEPLOY_API_URL` (the production API base URL that the web build talks to) and `DEPLOY_BACKUP_CMD` (the DB backup command that runs on the server; no double quotes in it).
```js
import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
if (existsSync('.env')) process.loadEnvFile('.env');
const missing = ['DEPLOY_SSH', 'DEPLOY_PATH', 'DEPLOY_URL', 'DEPLOY_API_URL', 'DEPLOY_BACKUP_CMD'].filter((v) => !process.env[v]);
if (missing.length) { console.error(`Missing in .env: ${missing.join(', ')}`); process.exit(1); }
const { DEPLOY_SSH: ssh, DEPLOY_PATH: dir, DEPLOY_URL: url, DEPLOY_BACKUP_CMD: backup } = process.env;
const local = (cmd) => { console.log(`\n$ ${cmd}`); execSync(cmd, { stdio: 'inherit' }); };
const remote = (cmd) => local(`ssh ${ssh} "cd ${dir} && ${cmd}"`);

if (execSync('git rev-parse --abbrev-ref HEAD').toString().trim() !== 'main') { console.error('Deploy only from main.'); process.exit(1); }
local('git push origin main');   // the pre-push hook proves CI passed on this code
remote(backup);                  // 1. backup the DB first
remote('git pull --ff-only');    // 2. new code
if (existsSync('api/artisan')) { // Laravel (cPanel or VPS): shared hosting has no Node, so build here and upload
  // A production build against the production API: never the local .env's VITE_API_URL or NODE_ENV.
  execSync('npm run build --prefix web', { stdio: 'inherit', env: { ...process.env, NODE_ENV: 'production', VITE_API_URL: process.env.DEPLOY_API_URL } });
  local(`scp -r web/dist/. ${ssh}:${dir}/web/dist/`);
  remote('cd api && composer install --no-dev --optimize-autoloader && php artisan migrate --force && php artisan config:cache');
} else {                         // VPS + Node API
  // --include=dev: the web build needs vite and @tailwindcss/vite even when the server's shell exports NODE_ENV=production.
  remote(`npm ci --prefix api --omit=dev && npm ci --prefix web --include=dev && npm run migrate --prefix api && NODE_ENV=production VITE_API_URL=${process.env.DEPLOY_API_URL} npm run build --prefix web && pm2 reload api`);
}
local(`node scripts/smoke.mjs ${url}`);   // 3. smoke test; if it fails, roll back (doc 06 §5)
```

## Deploy by hosting decision (TECH-03)
| Hosting | One-time setup (the Owner does it, the agent gives steps) | Every release |
|---|---|---|
| Vercel/Netlify (web) + Render/Railway (API) | Connect the GitHub repo, production branch `main`; set env vars in the host dashboard; API pre-deploy command `npm run migrate` | `git push origin main` → the host builds and deploys → `npm run smoke -- <url>` |
| VPS | Node, nginx, pm2, DB, HTTPS (certbot); SSH key for the Owner's machine | `npm run deploy`: DB backup → `git pull` → `npm ci` → migrate → build web → `pm2 reload api` → smoke |
| Shared cPanel (Laravel) | SSH access (cPanel → SSH Access) with git and composer on the server, the repo cloned into the project folder, the domain's document root on `web/dist` and the API's on `api/public` | `npm run deploy`: upload `web/dist` → `composer install --no-dev` → `php artisan migrate --force` → smoke |

**SPA fallback** (the web app uses `BrowserRouter`): the host serves a pre-rendered file when one exists and the app shell for every other path. P01 adds it for the chosen host with `/index.html` as the shell: Vercel `vercel.json` rewrite to `/index.html` · Netlify `web/public/_redirects` with `/* /index.html 200` · nginx `try_files $uri $uri/ /index.html;` · cPanel `.htaccess` rewrite of non-files to `index.html`. Once the public panel pre-renders `/` into `index.html`, change the fallback target to `/spa.html` (the untouched shell its pre-render script writes), so a logged-in route never shows the home page's HTML first. `vite preview` keeps falling back to `index.html`; `main.jsx` then renders fresh because `data-prerendered` doesn't match.

## Rollback
- Code: `git revert <commit>` → `git push origin main` (redeploys), or the host's "redeploy previous" button.
- DB: migrations are backward-compatible (expand → contract). Restore the pre-deploy backup only for data corruption.
- Rehearse once before launch and record it in the launch report.

## Rules
- Tests never touch the production or dev DB. API tests use `app_test`, E2E uses `app_e2e`; both are reset by the test runs.
- Build phases run `npm run ci:quick` only: no browser test, no Lighthouse, no load test. `npm run ci:launch` runs once, in the Launch phase. After a failure: fix everything, check with `npm run e2e -- <spec>`, then `npm run ci:failed`.
- Every E2E test of every panel must pass in `npm run ci:launch` before a production deploy.
- Never `git push --no-verify`, never force-push, never push another branch, never edit or create `.ci-pass` or `.ci-state.json` by hand.
- Secrets live in `.env` (local) and in the host's settings (production), never in the repo.
- `.gitignore` also covers `.ci-pass`, `.ci-state.json`, `test-results/`, `playwright-report/`, `.lighthouseci/` and `e2e/.auth/`. `.gitattributes` has `* text=auto eol=lf`.
