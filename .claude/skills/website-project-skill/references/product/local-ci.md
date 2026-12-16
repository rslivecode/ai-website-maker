# Local CI/CD (all checks on the developer's machine; GitHub gets only `main`)

No GitHub Actions and no pull requests. One script runs the whole pipeline locally. A git pre-push hook runs it before every push, so `main` on GitHub is always green. Production updates from `main` through the host's auto-deploy, or through one deploy script.

```
code → npm run ci:quick (while working) → commit → npm run ci (phase end) → git push origin main
                                                         ↑ pre-push hook runs npm run ci again; a failure blocks the push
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
    "smoke": "node scripts/smoke.mjs",
    "db:migrate": "npm run migrate --prefix api",
    "db:seed": "npm run seed --prefix api"
  }
}
```
Adapt the steps to the stack (D- decision), and keep the script names the same:
| Stack | Change |
|---|---|
| Laravel API (TECH-01 = B) | `api` steps become `cd api && vendor/bin/pint --test`, `php artisan test`, `composer audit` |
| Supabase (TECH-01 = C) | no `api/`: `supabase/` holds migrations, RLS policies and edge functions; run `supabase start` locally, `supabase db reset` before tests, and test RLS and RPCs with integration tests through `supabase-js` |
| No backend (content site) | drop every `api` step, the DB scripts and the `TEST_DATABASE_URL` check |

## `scripts/ci.mjs`
Runs the steps in order, stops at the first failure, and prints a summary table.
```js
import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
if (existsSync('.env')) process.loadEnvFile('.env');   // Node 22+: the shell doesn't load .env, so load it here
const quick = process.argv.includes('--quick');
const launch = process.argv.includes('--launch');   // Launch phase only: adds Lighthouse + load test
if (!process.env.TEST_DATABASE_URL) { console.error('TEST_DATABASE_URL is missing in .env. Tests run only against app_test.'); process.exit(1); }
const test = { ...process.env, NODE_ENV: 'test', DATABASE_URL: process.env.TEST_DATABASE_URL };
const build = { ...process.env, NODE_ENV: 'production' };   // never build with NODE_ENV=test: React would ship its development build
const steps = [
  ['lint', 'npm run lint --prefix web && npm run lint --prefix api', test],
  ['unit + integration (api)', 'npm test --prefix api', test],      // migrates + seeds app_test
  ['unit (web)', 'npm test --prefix web', test],
  ...(quick ? [] : [
    ['build (web)', 'npm run build --prefix web', build],
    ['e2e + axe', 'npx playwright test', test],                       // webServer starts api (app_test) + vite preview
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
process.exit(results.some((r) => r[1] === 'FAIL') ? 1 : 0);
```

## `.githooks/pre-push`
```sh
#!/bin/sh
branch=$(git rev-parse --abbrev-ref HEAD)
if [ "$branch" != "main" ]; then echo "Only main is pushed in this project."; exit 1; fi
npm run ci || { echo "Local CI failed: push blocked."; exit 1; }
```
Make it executable (`git update-index --chmod=+x .githooks/pre-push`). `npm install` runs `prepare`, which activates the hook.

## `playwright.config` essentials
- `webServer`: start the API with `TEST_DATABASE_URL` and the web app with `vite preview` (the production build), then wait for `/api/v1/health`.
- Projects: Desktop Chromium and a mobile viewport (Pixel 7).
- Every spec file is named after its FLOW (`e2e/flow-003-book-tutor.spec.js`). Test names start with the TC ID.
- `@axe-core/playwright` on every route a phase builds: fail on `serious` and `critical` violations.

## `lighthouserc.cjs` (created in P01; each panel phase adds its routes)
- `ci.collect`: `startServerCommand` starts the API against `app_test` and `vite preview`; `url` lists the key routes of every finished panel. Logged-in routes use a `puppeteerScript` that signs in as the seed user.
- `ci.assert`: the Lighthouse targets from `quality-bar.md` (public routes and logged-in routes as two `assertMatrix` entries).
- Runs in `npm run ci:launch` and in a panel phase's Lighthouse box (`npx @lhci/cli autorun`), never in the pre-push hook.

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
- Tests never touch the production DB. `TEST_DATABASE_URL` points to `app_test`, which is reset on every run.
- Never `git push --no-verify`, never force-push, never push another branch.
- Secrets live in `.env` (local) and in the host's settings (production), never in the repo.
