# ai-website-maker

Two AI-agent skills that take a website idea from a rough description to a finished, tested website, one panel at a time. You only copy and paste prompts.

| Skill | What it does |
|---|---|
| **`website-project-skill`** | Asks you multiple-choice questions (Banglish) until the idea is 100% clear. Then it writes 7 working documents, a phase plan sized to your project, and one copy-ready prompt per build phase. A script checks that every requirement is traced to a screen, an API, a test and a phase. |
| **`ui-design-system`** | React 19 + Vite + Tailwind v4 design system with 178+ ready components, blocks and 4 page templates. Every screen of your site is built from it. |

Works with Claude Code (reads `.claude/skills/` automatically) and with Antigravity (`.agents/skills.json` points to the same folder).

## 1. Set up (once per website)

```powershell
git clone --depth 1 https://github.com/rslivecode/ai-website-maker.git my-website
```

```powershell
cd my-website; Remove-Item -Recurse -Force .git; git init -b main
```

The second line gives your website its own fresh git history, so nothing is ever pushed back to this repository. To back the project up on GitHub, create an **empty** repository there and add it:

```powershell
git remote add origin https://github.com/<you>/<your-repo>.git
```

You also need [Node.js](https://nodejs.org) 22+ and [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for the local database). For a Laravel backend also PHP 8.3+, Composer and the PCOV extension (for the test coverage check; the agent tells you if it is missing). Open the `my-website` folder in your AI agent (for example run `claude` in it).

## 2. Prompt 1: start with your idea

Copy this, fill in your idea, and paste it to the agent:

```text
website-project-skill use kore amar website-er puro plan banao.

Idea: <2-5 line-e apnar website-er idea>
Kar jonno: <kara use korbe>
Main kaj: <user website-e giye ki ki korbe>
Tech: <jana thakle likhun, na janle "tumi suggest koro">
Budget / Time: <monthly budget, kobe launch korte chan>
```

The agent will then:
1. Ask questions in rounds. Each question has a ⭐ recommended answer; reply like `1A 2C 3B`.
2. Show a checklist and say **"Business idea 100% clear"**. Reply `ok` to confirm.
3. Write the plan into `project-docs/`, plus `AGENTS.md` and `CLAUDE.md` (the rules every later agent session loads).
4. Tell you which prompt to paste next.

## 3. Prompt 2: continue building, one phase per session

Open a **new** agent session for every phase and paste this. It is the same text every time, and it also continues a phase that stopped halfway:

```text
project-docs/STATUS.md poro. "Next" e je phase ache, tar prompt file project-docs/prompts/ theke kholo ar oi file-er box-er prompt hubohu follow kore phase-ta shesh koro.
```

Or open `project-docs/prompts/` and paste the box from the next file yourself:

| Phase | What it builds |
|---|---|
| `P01-foundation.md` | repo, tools, local CI, database, and an empty shell for every panel |
| `P02-backend-….md` … | database tables, business rules and API, one domain group per phase |
| `P0x-panel-….md` … | **one panel completely**: public website, user panel, admin panel… (a large panel is split into parts) |
| `PNN-launch.md` | full tests, security and speed checks, production deploy, launch report |

A small site has about 4–5 phases; a large one has up to about 16. Each phase prompt tells the agent to keep working until every "Done when" box is true. The agent stops only when it needs you: to spend money, create an account, put a secret in `.env`, or approve the first production deploy. Those items also appear under **"Waiting for the Owner"** in `project-docs/STATUS.md`.

When a phase finishes, the agent shows the evidence for each check, updates `STATUS.md`, commits, pushes `main`, and names the next prompt.

## 4. Prompt 3: change something or add a feature

```text
website-project-skill use koro. Change request: <ki change ba notun feature chan>
```

The agent saves it as `project-docs/changes/CR-###.md`, shows the impact, asks before anything that changes cost or scope, updates the docs and adds new phases. Finished phases are never edited.

## Testing and GitHub

- **All checks run on your computer:** lint, unit and API tests with a coverage check, build with a bundle-size budget, browser tests with an accessibility scan and a console-error check, and a dependency audit (`npm run ci`). The Launch phase adds Lighthouse and a load test (`npm run ci:launch`). There are no GitHub Actions.
- **Fast by design:** while coding, the agent runs `npm run ci:quick` (a few minutes) and only the browser tests it touched (`npm run e2e -- <spec>`). The full `npm run ci` runs once at the end of a phase; failures are fixed together and re-checked with `npm run e2e:failed`, not with a new full run. Browser tests run in parallel, each on its own data, and the mobile device runs only the tests that depend on screen size.
- **Only the `main` branch is used.** A git pre-push hook blocks the push unless the full CI passed on exactly that code (it runs the CI again only if the code changed since), so GitHub only ever receives tested code.
- **Production** updates from `main`: the host deploys automatically when you push (Vercel, Netlify, Render, Railway), or `npm run deploy` deploys it over SSH (VPS, or cPanel with SSH access). The agent asks you before the first production deploy.

## What gets created

The cloned folder is your project root. It fills up in three steps:

```
my-website/
│  ── after cloning ──
├─ .claude/skills/
│  ├─ website-project-skill/   planning: MCQs, docs, phase prompts, trace check
│  └─ ui-design-system/        design system and the component library (library/)
├─ .agents/skills.json         points Antigravity to the same skills
├─ .gitignore  .gitattributes
├─ README.md                   this file (P01 replaces it with your project's README)
│
│  ── after Prompt 1 (the plan) ──
├─ AGENTS.md  CLAUDE.md        rules every agent session loads
├─ project-docs/
│  ├─ 01-business-case-gtm.md     money, market, risks, legal, marketing, assumptions
│  ├─ 02-prd.md                   requirements and the decision log (your MCQ answers)
│  ├─ 03-srs-tech-design.md       architecture, database, API
│  ├─ 04-ux-ui-spec.md            panels, flows, screens (each from the UI library)
│  ├─ 05-backlog-test-plan.md     user stories and test cases
│  ├─ 06-release-launch-plan.md   local CI, deploy, rollback, launch checklist
│  ├─ 07-content-seo.md           all text on the site, SEO, emails, FAQ, legal drafts
│  ├─ STATUS.md                   where the project is, and the next prompt
│  ├─ prompts/P01-….md …          one copy-ready prompt per phase
│  ├─ changes/CR-###.md           change requests (Prompt 3)
│  ├─ self-check.md               traceability check result
│  └─ launch-report.md            written by the Launch phase
│
│  ── after the build phases (P01 … Launch) ──
├─ web/                        React website; pages/ has one folder per panel, ui/ blocks/ lib/ are copied from the library
├─ api/                        backend (Laravel uses its own layout; Supabase uses supabase/; a content site has none)
├─ e2e/                        browser tests (Playwright)
├─ scripts/                    local CI, bundle budget, smoke test, deploy
├─ .githooks/pre-push          blocks a push until the full CI passed
├─ docker-compose.yml          local databases (dev, test, e2e)
└─ .env.example                every setting, no real values (.env is never committed)
```

Product code never goes inside `.claude/skills/`: the needed library files are copied into `web/src/`. The full layout is in [`folder-structure.md`](.claude/skills/website-project-skill/references/product/folder-structure.md).

Check traceability yourself any time:

```powershell
node .claude/skills/website-project-skill/scripts/trace-check.mjs project-docs
```

## Use the skills in an existing project

Copy `.claude/skills/` (both skills, together) into your project's `.claude/` folder. To use them in every project, copy them into your user skills folder instead:

```powershell
Copy-Item .\.claude\skills\* "$env:USERPROFILE\.claude\skills" -Recurse -Force
```

Always copy **both** skills side by side: `website-project-skill` reads `../ui-design-system/`.

## Troubleshooting

| Problem | Fix |
|---|---|
| The agent stopped in the middle of a phase | Open a new session and paste Prompt 2. It continues from "Stopped mid-phase" in `STATUS.md`. |
| `git push` is blocked | Local CI failed. Run `npm run ci`, or ask the agent: "npm run ci fail korche, sob fail ekshathe thik koro, tarpor npm run e2e:failed diye check koro". |
| Browser tests are slow | Ask the agent to check them against "Rules for every E2E test" in `.claude/skills/website-project-skill/references/product/local-ci.md` (parallel workers, own data, no fixed waits). |
| You don't know which phase is next | Open `project-docs/STATUS.md` and look at **Next**. |
| You want to change the plan after building started | Use Prompt 3, not Prompt 1. |
