# CI/CD baseline (GitHub Actions; adapt to the hosting decision)

Three workflows. The same commit builds the same artefact for staging and production. Production requires a `v*` tag and approval through a GitHub **environment** named `production`, with the Owner as required reviewer.

## `.github/workflows/ci.yml`
```yaml
name: CI
on:
  pull_request:
  push: { branches: [main] }
jobs:
  test:
    runs-on: ubuntu-latest
    services:
      db: # match TECH-02; Postgres shown
        image: postgres:16
        env: { POSTGRES_PASSWORD: test, POSTGRES_DB: app_test }
        ports: ['5432:5432']
        options: >-
          --health-cmd pg_isready --health-interval 5s --health-retries 10
    env:
      DATABASE_URL: postgres://postgres:test@localhost:5432/app_test
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci --prefix web && npm ci --prefix api
      - run: npm run lint --prefix web && npm run lint --prefix api
      - run: npm test --prefix api          # unit + integration (runs migrations on test DB)
      - run: npm test --prefix web
      - run: npm run build --prefix web
      - run: npx playwright install --with-deps chromium
      - run: npm run e2e                     # starts api+web, runs e2e/ incl. axe checks
      - run: npm audit --audit-level=high --prefix web && npm audit --audit-level=high --prefix api
      - uses: actions/upload-artifact@v4
        if: always()
        with: { name: test-report, path: playwright-report }
```

## `deploy-staging.yml` (on push to `main` after CI passes)
Steps: checkout → build web with `VITE_API_URL=${{ vars.STAGING_API_URL }}` → run DB migrations against `secrets.STAGING_DATABASE_URL` → deploy API (host deploy hook or CLI) → deploy web → smoke test: `curl -f $STAGING_API_URL/api/v1/health` and `curl -f $STAGING_WEB_URL`.

## `deploy-production.yml` (on tag `v*`, `environment: production`)
Same as staging, plus: a DB backup step before migrations, production secrets/vars, and smoke tests on production URLs. After a failed smoke test, the job fails and prints the rollback command.

## Host adapters
| Hosting (TECH-03) | Web deploy | API deploy |
|---|---|---|
| Vercel/Netlify + Render/Railway | `vercel deploy --prebuilt --prod` / Netlify CLI | Render deploy hook `curl -X POST $RENDER_HOOK` / `railway up` |
| VPS | rsync `web/dist` to nginx root | SSH: `git pull && npm ci && npm run migrate && pm2 reload api` |
| cPanel (Laravel) | FTP/SSH upload of `web/dist` | SSH: `composer install --no-dev && php artisan migrate --force` |

## Rollback
Re-run the production workflow on the previous tag (`workflow_dispatch` input `ref`), or use the host's instant-rollback feature. Migrations must be backward-compatible (expand → contract).
