# Standard folder structure

This is the default monorepo. Adapt the `api/` internals to the chosen backend (D- decision), and keep the top level the same. Supabase replaces `api/` with `supabase/` (migrations, policies, functions). A content site with no backend has no `api/`.

```
<project>/
├─ AGENTS.md  CLAUDE.md         # rules every AI agent session loads (CLAUDE.md just imports AGENTS.md)
├─ project-docs/                 # docs 01–07, STATUS.md, prompts/P*.md, changes/, self-check.md, launch-report.md
├─ web/                          # React 19 + Vite + Tailwind v4 (ui-design-system)
│  ├─ src/
│  │  ├─ ui/  blocks/  lib/      # copied from ui-design-system/library (only what is used)
│  │  ├─ index.css               # design tokens (brand ramp changed here only)
│  │  ├─ app/                    # router, providers (Theme, Toast, Auth), layouts
│  │  ├─ pages/                  # one folder per panel (PNL): public/, <role>/, admin/
│  │  ├─ features/               # feature logic: <feature>/{components,hooks}
│  │  ├─ api/                    # client.js (fetch wrapper, error mapping) + one file per resource
│  │  └─ config.js               # reads import.meta.env.VITE_* only
│  ├─ tests/                     # Vitest unit tests (*.test.jsx)
│  └─ package.json
├─ api/                          # backend (Node example; Laravel uses its standard layout)
│  ├─ src/
│  │  ├─ routes/  controllers/  services/  repositories/
│  │  ├─ middleware/             # auth, role guard, rate limit, error handler
│  │  ├─ validation/             # request schemas
│  │  ├─ jobs/                   # scheduled/background jobs
│  │  └─ config/                 # env parsing (fails fast on missing vars)
│  ├─ db/  migrations/  seeds/
│  ├─ tests/  unit/  integration/
│  └─ package.json
├─ e2e/                          # Playwright specs named after FLOW-/TC- IDs
│  ├─ global-setup.js            # reset app_e2e + one saved session per seed role (e2e/.auth/, git-ignored)
│  ├─ support/auth.js            # auth headers for a saved session (token or cookie + XSRF)
│  ├─ support/test.js            # test fixtures: unique(), cleanup(), api, page (fails on console errors)
│  ├─ support/ci-reporter.js     # saves the failed tests for npm run ci:failed
│  ├─ support/responsive.js      # checkRoute(): 3 widths, axe in light and dark mode
│  ├─ lighthouse-login.cjs       # signs in before Lighthouse opens a logged-in route
│  ├─ load.mjs                   # load test (Launch phase)
│  ├─ global-settings.spec.js    # the only spec that changes site-wide settings (runs first, serial)
│  └─ responsive-<panel>.spec.js # every route of a panel through checkRoute() (@mobile)
├─ scripts/                      # ci.mjs (local CI), serve-api.mjs (E2E API), bundle-budget.mjs, smoke.mjs, deploy.mjs (only for a host without auto-deploy)
├─ .githooks/pre-push           # ci.mjs --verify: CI must have passed on the pushed code
├─ .gitattributes               # * text=auto eol=lf (keeps the hook and scripts LF on Windows)
├─ playwright.config.js  lighthouserc.cjs
├─ .env.example                  # every variable, no real values
├─ docker-compose.yml            # local DB with app_dev, app_test and app_e2e
└─ README.md                     # setup, scripts, env vars, deploy, links to project-docs
```

## Rules
- Each folder has one responsibility. Business rules never live in `controllers/` or React components.
- Name tests after IDs: `e2e/flow-001-book-tutor.spec.js` containing `test('TC-012 …')`.
- No `.github/workflows/`: all checks run locally (`product/local-ci.md`).
- No file over ~300 lines. Split by feature, not by type.
- `.env` is never committed. `.env.example` stays complete.
