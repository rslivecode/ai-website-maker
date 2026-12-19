# Local CI/CD (all checks on the developer's machine; GitHub gets only `main`)

No GitHub Actions and no pull requests. One script runs the whole pipeline locally. A git pre-push hook makes sure it passed before every push, so `main` on GitHub is always green. Production updates from `main` through the host's auto-deploy, or through one deploy script.

The pipeline is built to be **fast and to find every failure in one run**: the full suite runs once per phase, not once per fix.

```
each task:  code + tests → npm run ci:quick (lint, unit, build, bundle budget; ~1-3 min)
            → npm run e2e -- e2e/<spec this task touched>   (desktop only, parallel, DB reset automatically)
            → commit
phase end:  npm run ci (once) → fix ALL reported failures together → npm run e2e:failed until green → npm run ci (once more)
push:       pre-push hook runs ci.mjs --verify: skips when full CI already passed on this exact code, otherwise runs it
GitHub main ──(host auto-deploy, or npm run deploy)──▶ production ──▶ npm run smoke -- <url>
```

## Root `package.json` scripts
```json
{
  "scripts": {
    "prepare": "git config core.hooksPath .githooks",
    "dev": "concurrently -n api,web \"npm run dev --prefix api\" \"npm run dev --prefix web\"",
    "ci": "node scripts/ci.mjs",
    "ci:quick": "node scripts/ci.mjs --quick",
    "ci:launch": "node scripts/ci.mjs --launch",
    "e2e": "playwright test --project=desktop",
    "e2e:mobile": "playwright test --project=mobile",
    "e2e:failed": "playwright test --last-failed",
    "smoke": "node scripts/smoke.mjs",
    "db:migrate": "npm run migrate --prefix api",
    "db:seed": "npm run seed --prefix api"
  }
}
```
Adapt the steps to the stack (D- decision), and keep the script names the same:
| Stack | Change |
|---|---|
| Laravel API (TECH-01 = B) | `api` steps become `cd api && php vendor/bin/pint --test` (call PHP tools through `php`: `vendor/bin/…` alone fails in the Windows shell), `php artisan test --parallel` (Laravel creates one database per process, `app_test_test_1`, `app_test_test_2`…, so the test DB user needs CREATE DATABASE permission), `composer audit`. E2E reset: `php artisan migrate:fresh --seed --force`; run `php artisan schema:dump` once the migrations settle, so the reset stays fast. The API config reads `DB_URL` (and `SANCTUM_STATEFUL_DOMAINS` / CORS for `127.0.0.1:4173` when `APP_ENV=e2e`). |
| Supabase (TECH-01 = C) | no `api/`: `supabase/` holds migrations, RLS policies and edge functions; run `supabase start` locally, `supabase db reset` before tests and in the E2E global setup, and test RLS and RPCs with integration tests through `supabase-js`. There is one local database: drop `scripts/serve-api.mjs` and its webServer entry (the API is the running `supabase start` stack), point `TEST_DATABASE_URL` and `E2E_DATABASE_URL` at it, and run the API tests and E2E one after the other (never at the same time), since both reset it |
| No backend (content site) | drop every `api` step, the DB scripts, `scripts/serve-api.mjs` and both database URL checks |

## Three databases, never shared
| Database | Used by | Reset |
|---|---|---|
| `app_dev` | `npm run dev` | by hand (`npm run db:migrate`, `npm run db:seed`) |
| `app_test` (`TEST_DATABASE_URL`) | API unit + integration tests | by the test runner (migrations + transactions / per-process DBs) |
| `app_e2e` (`E2E_DATABASE_URL`) | Playwright only, through the API on `:4100` | `migrate:fresh --seed` in the Playwright global setup, on **every** E2E run |

E2E data can never leak into API tests (and the other way round), and every E2E run starts from the same seed, so a leftover from a failed run can't break the next one.

## `scripts/ci.mjs`
Runs the steps in order, stops at the first failing step, and prints a summary table. Playwright reports **every** failing test of the run, not only the first.
```js
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
if (existsSync('.env')) process.loadEnvFile('.env');   // Node 22+: the shell doesn't load .env, so load it here
const has = (flag) => process.argv.includes(flag);
const quick = has('--quick'), launch = has('--launch'), verify = has('--verify');
const sh = (cmd, env = process.env) => execSync(cmd, { env, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
const STAMP = '.ci-pass';   // git-ignored: the tree hash full CI last passed on

// Hash of the working tree exactly as git would commit it (tracked + untracked, .gitignore respected).
function treeHash() {
  const env = { ...process.env, GIT_INDEX_FILE: sh('git rev-parse --git-path ci-index') };
  sh('git add -A', env);
  return sh('git write-tree', env);
}
// Pre-push: skip the full run when it already passed on this code and only docs changed since.
if (verify && existsSync(STAMP)) {
  try {
    const changed = sh(`git diff --name-only ${readFileSync(STAMP, 'utf8').trim()} HEAD`).split('\n').filter(Boolean);
    if (changed.every((f) => f.startsWith('project-docs/') || /^[^/]+\.md$/.test(f))) {
      console.log('Full CI already passed on this code (only docs changed since). Push allowed.');
      process.exit(0);
    }
  } catch { /* unknown stamp: run the full CI */ }
}

for (const v of ['TEST_DATABASE_URL', 'E2E_DATABASE_URL']) {
  if (!process.env[v]) { console.error(`${v} is missing in .env. Tests never use the dev or production database.`); process.exit(1); }
}
const tree = quick ? null : treeHash();   // the code this run tests
// DATABASE_URL for a Node API, DB_URL for Laravel: without it, php artisan test would fall back to api/.env (app_dev).
const test = { ...process.env, NODE_ENV: 'test', DATABASE_URL: process.env.TEST_DATABASE_URL, DB_URL: process.env.TEST_DATABASE_URL };
// Never build with NODE_ENV=test: React would ship its development build. The build talks to the E2E API.
const build = { ...process.env, NODE_ENV: 'production', VITE_API_URL: 'http://127.0.0.1:4100' };
const e2e = { ...process.env, E2E_PREVIEW: '1' };   // E2E runs against the production build just made
const steps = [
  ['lint', 'npm run lint --prefix web && npm run lint --prefix api', test],
  ['unit + integration (api)', 'npm test --prefix api', test],
  ['unit (web)', 'npm test --prefix web', test],
  ['build (web)', 'npm run build --prefix web', build],
  ['bundle budget', 'node scripts/bundle-budget.mjs', process.env],
  ...(quick ? [] : [
    ['e2e + axe (desktop + mobile)', 'npx playwright test', e2e],
    ['audit', 'npm audit --audit-level=high --prefix web && npm audit --audit-level=high --prefix api', test],
  ]),
  ...(launch ? [['lighthouse', 'npx @lhci/cli autorun', test], ['load test', 'node e2e/load.mjs', test]] : []),
];
const results = [];
for (const [name, cmd, env] of steps) {
  const t = Date.now();
  try { execSync(cmd, { stdio: 'inherit', env }); results.push([name, 'PASS', Date.now() - t]); }
  catch { results.push([name, 'FAIL', Date.now() - t]); break; }
}
console.table(results.map(([step, result, ms]) => ({ step, result, seconds: (ms / 1000).toFixed(1) })));
const failed = results.find((r) => r[1] === 'FAIL');
if (failed?.[0].startsWith('e2e')) {
  console.log('\nE2E failed. Read the WHOLE list above (or npx playwright show-report), group the failures by cause, fix them all,');
  console.log('re-run only them with "npm run e2e:failed" until green, then run "npm run ci" once more.');
}
if (!failed && tree) writeFileSync(STAMP, tree);
process.exit(failed ? 1 : 0);
```

## `scripts/bundle-budget.mjs`
Runs in `ci:quick` too, so an oversized bundle shows up in the task that caused it, not at the end of the phase.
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

## `.githooks/pre-push`
```sh
#!/bin/sh
branch=$(git rev-parse --abbrev-ref HEAD)
if [ "$branch" != "main" ]; then echo "Only main is pushed in this project."; exit 1; fi
node scripts/ci.mjs --verify || { echo "Local CI failed: push blocked."; exit 1; }
```
Make it executable (`git update-index --chmod=+x .githooks/pre-push`). `npm install` runs `prepare`, which activates the hook. `--verify` skips the run only when the last full `npm run ci` passed on exactly the code being pushed (a later commit that changes only `project-docs/` or root `*.md` files is allowed); any code change runs the full CI again.

## `scripts/serve-api.mjs` (the E2E API on `:4100`, started by Playwright)
```js
// API for E2E on 127.0.0.1:4100 against app_e2e. Node API: one process.
// Laravel: PHP's built-in server answers one request at a time (PHP_CLI_SERVER_WORKERS doesn't work on Windows),
// so it runs a pool of PHP servers behind a round-robin proxy and parallel Playwright workers don't queue.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { cpus } from 'node:os';
import http from 'node:http';
if (existsSync('.env')) process.loadEnvFile('.env');
const PORT = 4100, DB = process.env.E2E_DATABASE_URL;
const run = (cmd, args, env, cwd = 'api', stdio = 'inherit') =>
  spawn(cmd, args, { cwd, stdio, shell: process.platform === 'win32', env: { ...process.env, ...env } });
if (!existsSync('api/artisan')) {
  run('npm', ['run', 'start'], { PORT: String(PORT), NODE_ENV: 'test', APP_ENV: 'e2e', DATABASE_URL: DB });
} else {
  const n = Math.min(8, Math.max(2, cpus().length - 1));
  const ports = Array.from({ length: n }, (_, i) => PORT + 1 + i);
  // Laravel's router file finds index.php through getcwd(), so each server runs inside api/public (as artisan serve does).
  const router = '../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php';
  ports.forEach((p) => {
    const php = run('php', ['-S', `127.0.0.1:${p}`, '-t', '.', router], { APP_ENV: 'e2e', DB_URL: DB, DATABASE_URL: DB }, 'api/public', ['ignore', 'ignore', 'pipe']);
    // Print PHP errors only: the per-request access lines would bury the test results.
    php.stderr.on('data', (d) => String(d).split('\n').filter((l) => l && !/ (Accepted|Closing)$|\]: \w+ \//.test(l)).forEach((l) => console.error(l)));
  });
  let next = 0;
  http.createServer((req, res) => {
    const up = http.request({ host: '127.0.0.1', port: ports[next++ % n], path: req.url, method: req.method, headers: req.headers },
      (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
    up.on('error', () => { if (!res.headersSent) res.writeHead(502); res.end(); });   // Playwright keeps waiting until /health answers 200
    req.pipe(up);
  }).listen(PORT, '127.0.0.1');
}
```
In `APP_ENV=e2e` the API sends mail to the log/array driver, allows CORS from `http://127.0.0.1:4173`, and keeps every rate limit on (limits are keyed by IP + account, so parallel tests with unique emails don't hit each other's limits).

## `playwright.config.js`
```js
import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';
if (existsSync('.env')) process.loadEnvFile('.env');
const preview = !!process.env.E2E_PREVIEW;   // ci.mjs: production build. npm run e2e: Vite dev server, no build needed.
const ignore = [/global-settings\.spec/];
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
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://127.0.0.1:4173', actionTimeout: 10_000, navigationTimeout: 15_000, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    // Specs that change a site-wide setting run first, alone and in order, and restore the setting in finally.
    { name: 'global', testMatch: /global-settings\.spec/, use: devices['Desktop Chrome'] },
    { name: 'desktop', testIgnore: ignore, dependencies: ['global'], use: devices['Desktop Chrome'] },
    // Mobile runs only what depends on the viewport: the responsive spec of each panel + every FLOW happy path.
    { name: 'mobile', testIgnore: ignore, grep: /@mobile/, dependencies: ['global'], use: devices['Pixel 7'] },
  ],
  webServer: [
    { command: 'node scripts/serve-api.mjs', url: 'http://127.0.0.1:4100/api/v1/health', timeout: 120_000 },
    {
      command: `npm run ${preview ? 'preview' : 'dev'} --prefix web -- --host 127.0.0.1 --port 4173 --strictPort`,
      url: 'http://127.0.0.1:4173', timeout: 120_000, env: { VITE_API_URL: 'http://127.0.0.1:4100' },
    },
  ],
});
```
Ports 4100 and 4173 are used only by E2E, so a running `npm run dev` (app_dev) is never reused by tests.

## E2E support files
- `e2e/global-setup.js` runs once per Playwright run (after the servers are up, and also for `npm run e2e -- <spec>` and `e2e:failed`): it resets `app_e2e` and saves one signed-in session per seed role in `e2e/.auth/<role>.json` (git-ignored). Tests use `test.use({ storageState: 'e2e/.auth/<role>.json' })` instead of signing in through the UI.
```js
// Fresh app_e2e with seed data, then one saved session per seed role (local-ci.md "E2E support files").
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

// One entry per seed role (backend P0x seeds <role>@example.test with SEED_PASSWORD). Adapt labels to doc 07 copy.
const ROLES = [
  { role: 'admin', email: 'admin@example.test', home: '**/admin' },
  { role: 'member', email: 'member@example.test', home: '**/app' },
];

export default async function globalSetup() {
  const db = process.env.E2E_DATABASE_URL;
  const laravel = existsSync('api/artisan');
  execSync(laravel ? 'php artisan migrate:fresh --seed --force' : 'npm run db:reset', {
    cwd: 'api', stdio: 'inherit', env: { ...process.env, APP_ENV: 'e2e', DATABASE_URL: db, DB_URL: db },
  });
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
- `e2e/support/test.js`, imported by every spec instead of `@playwright/test`:
```js
import { readFileSync } from 'node:fs';
import { test as base, expect } from '@playwright/test';
let n = 0;
export const test = base.extend({
  // A value no other test, worker or seed row uses. unique.digits(16) for format-bound values (an ID like ca-pub-…).
  unique: async ({}, use, info) => {
    const id = `${info.workerIndex}${Date.now().toString(36)}${(n++).toString(36)}`;
    const unique = (prefix = 't') => `${prefix}-${id}`;
    unique.email = (prefix = 'user') => `${prefix}+${id}@example.test`;
    unique.digits = (len = 16) => `${Date.now()}${String(info.workerIndex).padStart(2, '0')}${String(n++).padStart(3, '0')}`.slice(-len);
    await use(unique);
  },
  // API context for the SAME user as the page (test.use({ storageState })), sending the same auth as the web client:
  // the saved cookies, plus a bearer token when the app keeps one in localStorage ('token').
  // Create preconditions and clean up here, not by clicking through the UI.
  api: async ({ playwright, storageState }, use) => {
    const state = typeof storageState === 'string' ? JSON.parse(readFileSync(storageState, 'utf8')) : storageState;
    const token = state?.origins?.flatMap((o) => o.localStorage).find((i) => i.name === 'token')?.value;
    const api = await playwright.request.newContext({
      baseURL: 'http://127.0.0.1:4100',
      storageState: state,
      extraHTTPHeaders: { Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    });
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

## Rules for every E2E test (fast and deterministic)
- **Own data.** A test that writes creates its own records with `unique()` values (never a hard-coded value that another test or the seed also uses, never a "placeholder" like `ca-pub-1234…`) and registers their removal with `cleanup()`. Seed rows are read-only.
- **Shared sessions stay valid.** A test that signs out, changes a password, role or profile, or deletes an account uses a user it created itself, never a seed user's saved session.
- **Site-wide settings** (plans, ads, maintenance mode, feature flags, limits like "Max 20 MB") change only in `e2e/global-settings.spec.js`, which runs first and alone (`test.describe.configure({ mode: 'serial' })`) and restores every value in `finally`.
- **Setup through the API, assert through the UI.** Only the steps the test verifies are clicked; preconditions come from the `api` fixture, which acts as the same user as the page (its `storageState`), so ownership checks pass for cleanup too. `cleanup(() => api.delete(...))` returns the response: a non-2xx teardown fails the test.
- **Locators:** `getByRole` / `getByLabel` with `{ exact: true }`, scoped to the region (`page.getByRole('dialog')`, a table row). No CSS classes, `nth()` or text that also appears elsewhere on the page.
- **Waiting:** only web-first assertions (`await expect(locator).toBeVisible()`, `toHaveText`, `toHaveURL`). Never `waitForTimeout`, never `if (await x.isVisible())`. After a save, wait for the response (`const saved = page.waitForResponse(...)` before the click, `await saved` after), then assert the resulting state (the row, the new value), not only the toast. For eventual results (queued email, job) use `await expect(async () => { … }).toPass({ timeout: 15_000 })`.
- **Focus:** use `fill()` for inputs. A keyboard-only test checks `await expect(el).toBeFocused()` before it presses keys.
- **Tags:** every FLOW happy path and each panel's `e2e/responsive-<panel>.spec.js` (every route at 375 px: no horizontal scroll, mobile navigation opens, axe) get `{ tag: '@mobile' }`. Validation, permission and CRUD variants run on desktop only; their logic does not depend on the viewport.
- **Proof of stability:** a new or changed spec passes `npm run e2e -- <spec> --repeat-each=3` before its task is committed.
- **Speed target:** the E2E step of `npm run ci` stays under about 10 minutes. If it grows past that, open the HTML report, sort by duration, and move slow UI setup to the `api` fixture.

## `playwright` essentials (kept from the plan)
- Every spec file is named after its FLOW (`e2e/flow-003-book-tutor.spec.js`). Test names start with the TC ID.
- `@axe-core/playwright` on every route a phase builds: fail on `serious` and `critical` violations.

## `lighthouserc.cjs` (created in P01; each panel phase adds its routes)
- `ci.collect`: `startServerCommand` starts `node scripts/serve-api.mjs` (API on :4100, `app_e2e`) and `vite preview --port 4173` on the build from the CI build step; `url` lists the key routes of every finished panel. Logged-in routes use a `puppeteerScript` that signs in as the seed user.
- `ci.assert`: the Lighthouse targets from `quality-bar.md` (public routes and logged-in routes as two `assertMatrix` entries).
- Runs in `npm run ci:launch` and in a panel phase's Lighthouse box (`npx @lhci/cli autorun`), never in the pre-push hook.

## `e2e/load.mjs` (Launch phase, in `ci:launch`)
No Playwright server is running at this point, so the script starts `scripts/serve-api.mjs` itself, waits until `/api/v1/health` answers 200, runs autocannon (or k6) on the endpoints of the performance NFRs, prints p95 per endpoint, exits 1 when a target is missed, and always stops the server it started (`finally`, killing the process tree on Windows with `taskkill /T /F`).

## `scripts/smoke.mjs <url>`
`fetch(<url>)` → 200 and the page contains the brand name. `fetch(<api url>/api/v1/health)` → 200. Exit 1 on any failure.

## Deploy by hosting decision (TECH-03)
| Hosting | One-time setup (the Owner does it, the agent gives steps) | Every release |
|---|---|---|
| Vercel/Netlify (web) + Render/Railway (API) | Connect the GitHub repo, production branch `main`; set env vars in the host dashboard; API pre-deploy command `npm run migrate` | `git push origin main` → the host builds and deploys → `npm run smoke -- <url>` |
| VPS | Node, nginx, pm2, DB, HTTPS (certbot); SSH key for the Owner's machine | `npm run deploy`: DB backup → `git pull` → `npm ci` → migrate → build web → `pm2 reload api` → smoke |
| Shared cPanel (Laravel) | cPanel Git Version Control pulling `main`, or SSH access | `npm run deploy`: upload `web/dist` → `composer install --no-dev` → `php artisan migrate --force` → smoke |

**SPA fallback** (the web app uses `BrowserRouter`): the host serves a pre-rendered file when one exists and `index.html` for every other path. P01 adds it for the chosen host: Vercel `vercel.json` rewrite to `/index.html` · Netlify `web/public/_redirects` with `/* /index.html 200` · nginx `try_files $uri $uri/ /index.html;` · cPanel `.htaccess` rewrite of non-files to `index.html`.

## Rollback
- Code: `git revert <commit>` → `git push origin main` (redeploys), or the host's "redeploy previous" button.
- DB: migrations are backward-compatible (expand → contract). Restore the pre-deploy backup only for data corruption.
- Rehearse once before launch and record it in the launch report.

## Rules
- Tests never touch the production or dev DB. API tests use `app_test`, E2E uses `app_e2e`; both are reset by the test runs.
- The full `npm run ci` runs once at the end of a phase, not after every fix. While fixing, run only the failing spec or `npm run e2e:failed`.
- Never `git push --no-verify`, never force-push, never push another branch, never edit or create `.ci-pass` by hand.
- Secrets live in `.env` (local) and in the host's settings (production), never in the repo.
- `.gitignore` also covers `.ci-pass`, `test-results/`, `playwright-report/` and `e2e/.auth/`.
