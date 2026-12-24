# Prompt template: P01 · Foundation

Fill every `{{…}}`, delete lines that don't apply, and wrap the result in the frame from `common.md`. Save it as `project-docs/prompts/P01-foundation.md`.

````markdown
# P01 · Foundation — {{Project}}
Copy everything inside the box below and paste it to your AI agent in a NEW session.

```text
{{opening from common.md}}

GOAL
Set up the repository, tooling, local CI and the empty app shells for {{Project}}, so that every later phase only adds features.

COVERS
NFR: {{code quality, secrets/env, browser support NFR IDs}} · PNL: {{every PNL ID}} (empty routed shells only)

READ FIRST
- project-docs/03-srs-tech-design.md §1 Architecture, §2 Environments
- project-docs/04-ux-ui-spec.md §1 Design foundation, §2 Panels
- project-docs/06-release-launch-plan.md §1–§3
- .claude/skills/ui-design-system/SKILL.md and references/setup.md
- .claude/skills/website-project-skill/references/product/local-ci.md (the local CI and hook setup to copy)

TASKS
1. Git: make sure this is a git repo on branch main. If the remote origin points to github.com/rslivecode/ai-website-maker, remove that remote and add the Owner's repo under "Waiting for the Owner" (the Owner adds it with: git remote add origin <url>).
2. Folder structure:
{{tree from product/folder-structure.md adapted to the stack, as indented lines}}
3. web/: Vite + React 19. Install react-router-dom framer-motion lucide-react recharts tailwind-merge, tailwindcss and @tailwindcss/vite. Copy from .claude/skills/ui-design-system/library/src: index.css, lib/*, ui/base.jsx, ui/theme.jsx (ThemeToggle) and ui/overlays.jsx (ToastProvider) (not data/sample.js). Add the no-flash theme script and fonts to index.html as in setup.md. Brand ramp: {{brand hue, D-0xx}}; CHART_COLORS[0] to match; LOCALE and CURRENCY in lib/format.js: {{e.g. en-IN + BDT}}{{; Bangla font stack, D-0xx}}.
4. web/ routing with BrowserRouter (real URLs, never HashRouter), plus the SPA fallback for {{host}} from local-ci.md: one layout per panel with its base route and auth guard, each showing a placeholder page, plus a placeholder /login route that the guards redirect to. Load every logged-in panel layout with React.lazy (the public panel stays in the main chunk for pre-rendering), so the bundle budget holds as panels grow:
{{PNL-01 Public website → / (no auth); PNL-02 … → /app (role=…); …}}
5. api/: {{backend stack, D-0xx}} with GET /api/v1/health → 200 {"status":"ok"}, a config loader that exits with a clear message when an env var is missing, the standard error shape, and structured JSON logging.
6. DB: {{DB, D-0xx}} connection, migration tool, db:migrate and db:seed, plus db:reset in api/package.json (fresh migrate + seed; Laravel: php artisan migrate:fresh --seed) for the E2E global setup, docker-compose.yml with app_dev, app_test and app_e2e databases. Seed users get their password from SEED_PASSWORD in .env.
7. Local CI exactly as in local-ci.md: scripts/ci.mjs (default, --quick, --launch, --failed, --verify), scripts/bundle-budget.mjs, scripts/serve-api.mjs, scripts/smoke.mjs, .githooks/pre-push, root package.json scripts (dev, ci, ci:quick, ci:launch, ci:failed, e2e, smoke, db:migrate, db:seed, prepare). Root dev dependencies: @playwright/test @axe-core/playwright concurrently @lhci/cli puppeteer (install with PUPPETEER_SKIP_DOWNLOAD=1; Lighthouse uses Playwright's Chromium), then npx playwright install chromium. Playwright exactly as in local-ci.md: playwright.config.js (parallel workers, projects global / desktop / mobile, E2E API on :4100 against app_e2e), e2e/global-setup.js (with ROLES empty: there is no sign-in form yet), e2e/support/auth.js, e2e/support/test.js (with the console-error check), e2e/support/ci-reporter.js, an empty e2e/global-settings.spec.js with serial mode, and one smoke test per panel shell with an axe check (the shell smoke tests are tagged @mobile and @smoke). lighthouserc.cjs and e2e/lighthouse-login.cjs as in local-ci.md with the / route. The coverage gate (api service layer ≥ 80%, checked by npm run ci once the first service file exists) as in local-ci.md "Coverage gate" ({{Node: @vitest/coverage-v8 and the coverage script; Laravel: PCOV and phpunit.xml source limited to app/Services; if php -m does not list pcov, put its install steps under "Waiting for the Owner"; none for a site without api/}}).
8. .env.example with every variable from SRS §2, including TEST_DATABASE_URL, E2E_DATABASE_URL and SEED_PASSWORD (names only, no real values). .gitignore covers .env, node_modules, dist, .ci-pass, .ci-state.json, test-results/, playwright-report/, .lighthouseci/ and e2e/.auth/. Add .gitattributes containing: * text=auto eol=lf (the pre-push hook must keep LF line endings on Windows).
9. README.md for this project: what it is, setup (npm install, docker compose up -d, copy .env.example to .env), commands, and a "Continue building" section that says: open a new agent session and paste this line:
   project-docs/STATUS.md poro. "Next" e je phase ache, tar prompt file project-docs/prompts/ theke kholo ar oi file-er box-er prompt hubohu follow kore phase-ta shesh koro.
10. Check that AGENTS.md and CLAUDE.md exist in the root and that their commands match what you built. Fix the commands table if needed.

RULES
- No features, no real screens, no business tables yet. Never copy preview/ from the library.
- No GitHub Actions workflows and no other branches.

DONE WHEN (every box needs evidence)
[ ] npm install sets the hook path (git config core.hooksPath prints .githooks).
[ ] npm run dev starts web on :5173 and api on :4000; GET /api/v1/health returns 200.
[ ] Every panel base route renders its empty shell; protected panels redirect to login when signed out; reloading a deep link such as /login in vite preview does not 404.
[ ] Starting the api with a required env var missing exits with a clear message.
[ ] Dark mode toggles and persists (localStorage ui-theme).
[ ] npm run ci:quick passes (lint, unit, build, bundle budget: initial JS ≤ 200 KB gzip) and takes under 3 minutes.
[ ] npm run e2e runs with more than 1 worker and resets app_e2e first; app_test and app_dev are untouched by it.
[ ] npm run ci passes: quick steps, e2e smoke + axe (0 serious/critical), audit. A push right after it does not run the CI again (the pre-push hook prints "already passed").
[ ] A throw-away spec that calls console.error makes npm run ci fail (the console-error check of e2e/support/test.js works); after correcting that spec, npm run ci:failed runs only that test and passes, and the coverage config holds the 80% threshold on the service layer only. Remove the throw-away spec afterwards.
[ ] .env is git-ignored and no secret is committed (git grep for the variable names finds only .env.example).

{{closing from common.md}}
```
````
