# AGENTS.md template → project root `AGENTS.md` (+ `CLAUDE.md`)

The skill writes these two files in the project root at the prompts step, before any build phase runs. Many AI coding agents (for example Codex, Cursor and GitHub Copilot) load `AGENTS.md` automatically; for any other agent, the phase prompts tell it to read the file. Claude Code loads `CLAUDE.md`, which only imports it, so the rules exist in one place. If either file already exists (an existing project), never overwrite it: add the rules below to `AGENTS.md` as a new section, and add `@AGENTS.md` to `CLAUDE.md` only if that line is missing.

`CLAUDE.md`
```markdown
@AGENTS.md
```

`AGENTS.md`
```markdown
# <Project> — rules for AI agents

<One-sentence description.> Planned with website-project-skill. The plan is in `project-docs/`, the progress is in `project-docs/STATUS.md`.

## Start of every session
1. Read `project-docs/STATUS.md`.
2. Run only the phase the user pasted, or the phase that **Next** points to if the user asked to continue. If STATUS shows that phase stopped midway, continue from "Stopped mid-phase".
3. Read the docs listed in that phase's prompt, not all of `project-docs/`.

## How to work
- Keep working until every "Done when" box of the phase is true. Don't stop between tasks to ask "shall I continue?".
- Loop for every task: write the code and its tests → `npm run ci:quick` → `npm run e2e -- <the specs this task added or changed>` → fix → commit → next task. Don't run `npm run ci` inside the loop. If the task changed something an earlier panel uses (API response, shared component, seed), run that panel's specs too.
- At the end of the phase run `npm run ci` once (browser tests: this phase's specs + one `@smoke` flow per panel; every test runs in the Launch phase with `npm run ci:launch`). If it fails, fix **all** reported failures before re-running anything (one cause often fails many tests: leftover data, a shared setting, a seed change), check them with `npm run e2e -- <spec>`, then run `npm run ci:failed` until it passes. Then CI has passed: never run the whole `npm run ci` again for a fix.
- E2E tests follow "Rules for every E2E test" in `.claude/skills/website-project-skill/references/product/local-ci.md`. In short: import `test` from `e2e/support/test.js`; every written value comes from `unique()` and is removed with `cleanup()`; seed rows are read-only; a test that signs out or edits a user uses its own user; site-wide settings change only in `e2e/global-settings.spec.js`; preconditions through the `api` fixture (it acts as the page's own user; a failed cleanup fails the test); `getByRole`/`getByLabel` with `exact: true`; web-first assertions only, never `waitForTimeout`; a console error fails the test; a new spec passes `--repeat-each=3`.
- Never weaken, skip or delete a test to make it pass. Fix the code.
- When the docs are ambiguous, choose the option that matches the docs best, record it in `project-docs/02-prd.md` Appendix A as a new `D-` row (reason: "agent default"), and continue.
- If your context is about to run out: commit what works, write "Stopped mid-phase" in STATUS.md, commit, and tell the user to paste the "Continue building" line from README.md in a new session.

## Stop and ask the Owner only for
- Spending money, or creating an account or paid service.
- The first production deploy, a DNS change, or publishing anywhere public.
- Destructive work on non-local data: dropping tables, deleting a bucket, irreversible migrations on production.
- Sending real emails, SMS or notifications to real people.
- A value only the Owner has. Never ask for a secret in the chat: name the variable and tell the Owner to put it in `.env` (or in the host's settings).
Write anything you're waiting for under "Waiting for the Owner" in STATUS.md, then keep working on what doesn't need it.

## Git and testing
- Only the `main` branch. No other branches, no pull requests, no GitHub Actions. All checks run locally.
- Commit after each finished task: `feat(P04): parent booking screens — FR-005, US-007` (Conventional Commits + phase + IDs).
- At the end of a phase: `npm run ci` (or `npm run ci:failed` after it) passes → update STATUS.md → commit → `git push origin main` (only if `origin` exists). The pre-push hook checks that CI passed on this code and runs it only if the code changed since. Never use `--no-verify`, force-push or touch `.ci-pass` / `.ci-state.json`.

## Project facts
| | |
|---|---|
| Stack | <web: React 19 + Vite + Tailwind v4 (ui-design-system) · api: … · db: …> |
| Layout | `web/`, `api/`, `e2e/`, `scripts/`, `project-docs/` |
| UI rules | `.claude/skills/ui-design-system/SKILL.md`: library first, tokens only, light + dark mode |
| Copy | all visible text and SEO meta come from `project-docs/07-content-seo.md` |
| Hosting | <host, how production updates from `main`> |

## Commands
| Task | Command |
|---|---|
| Install (also sets up git hooks) | `npm install` |
| Dev (web + api) | `npm run dev` |
| Quick check (lint, unit + integration, build, bundle budget) | `npm run ci:quick` |
| E2E for one spec (fresh E2E DB) | `npm run e2e -- e2e/<spec>.spec.js` |
| Local CI, once per phase (quick steps + this phase's E2E specs + `@smoke` + audit) | `npm run ci` |
| After a failed CI run: quick steps + only the failed E2E tests + the steps not reached | `npm run ci:failed` |
| Launch checks (CI with every E2E test + Lighthouse + load test) | `npm run ci:launch` |
| DB migrate / seed | `npm run db:migrate` / `npm run db:seed` |
| Smoke test a URL | `npm run smoke -- <url>` |
| Deploy (only if the host doesn't auto-deploy) | `npm run deploy` |
```
