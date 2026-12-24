# ai-website-maker

Turn a website idea into a finished, tested website by copying and pasting three prompts into an AI coding agent (Claude Code or Antigravity). You answer multiple-choice questions and approve a few things; the agent plans, builds, tests and deploys the site one panel at a time.

## How it works

```
Your idea ──▶ Prompt 1 ──▶ MCQ rounds ──▶ "Business idea 100% clear" ──▶ the plan
                            (you answer 1A 2C 3B)                        project-docs/ + one prompt per phase

the plan ──▶ Prompt 2 ──▶ P01 Foundation ──▶ backend phases ──▶ one phase per panel ──▶ Launch
             (new session      each phase: code + tests, local CI passes, commit, push main
              every phase)

any time ──▶ Prompt 3 ──▶ change request: impact, your OK, updated docs, new phases
```

This repository holds two skills that the agent loads automatically:

| Skill | What it does |
|---|---|
| **`website-project-skill`** | Asks you questions in Banglish until the idea is 100% clear. Then it writes 7 working documents, a phase plan sized to your project, and one copy-ready prompt per build phase. A script checks that every requirement is traced to a screen, an API, a test and a phase. |
| **`ui-design-system`** | React 19 + Vite + Tailwind v4 design system with 178 ready components and blocks and 4 page templates. Every screen of your site is built from it, in light and dark mode. |

## What you need

| Tool | Why |
|---|---|
| An AI coding agent: [Claude Code](https://claude.com/claude-code) or Antigravity | runs the prompts |
| [Git](https://git-scm.com) | version history, push to `main` |
| [Node.js](https://nodejs.org) 22.13 or newer (24 LTS works too) | the website, the tests, the local CI |
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) | the local database |
| Laravel backend only: PHP 8.3+, Composer, the PCOV extension | the API and its coverage check (the agent tells you if one is missing) |

## Step 1: set up (once per website)

Clone this repository into a new folder named after your website:

```powershell
git clone --depth 1 https://github.com/rslivecode/ai-website-maker.git my-website
```

Give the website its own fresh git history, so nothing is ever pushed back to this repository:

```powershell
cd my-website; Remove-Item -Recurse -Force .git; git init -b main
```

Optional: to back the project up on GitHub, create an **empty** repository there and add it:

```powershell
git remote add origin https://github.com/<you>/<your-repo>.git
```

Open the `my-website` folder in your agent. For Claude Code:

```powershell
claude
```

## Step 2: Prompt 1, plan the website

Copy this, fill in your idea, and paste it to the agent:

```text
website-project-skill use kore amar website-er puro plan banao.

Idea: <2-5 line-e apnar website-er idea>
Kar jonno: <kara use korbe>
Main kaj: <user website-e giye ki ki korbe>
Tech: <jana thakle likhun, na janle "tumi suggest koro">
Budget / Time: <monthly budget, kobe launch korte chan>
```

The agent then:
1. Sums up your idea and lists what is still unknown.
2. Asks 3–5 questions per round (idea and users, features, tech, business). Each has a ⭐ recommended answer with a reason. Reply like `1A 2C 3 Other: ...`. A question looks like this:
   ```text
   Q1.2 [USER-03] Tutor ke verify kora hobe kivabe?
   A) Admin manually NID/certificate check korbe
   B) Kono verify nai, review diye trust toiri hobe
   C) Third-party verification service
   D) Other (nije likhun)
   ⭐ Recommended: A — launch-e choto volume, manual check sosta ar trust beshi.
   ```
3. Shows a 12-point checklist and says **"Business idea 100% clear"**. Reply `ok` to confirm. Nothing is written before this.
4. Writes the plan into `project-docs/`, plus `AGENTS.md` and `CLAUDE.md` (the rules every later session loads), and runs the traceability check.
5. Shows the phase list and tells you to paste Prompt 2.

Want a stronger plan? Let a second AI agent audit it first: see [Tip 1](#tip-1-audit-the-plan-before-you-build).

## Step 3: Prompt 2, build one phase per session

Open a **new** agent session for every phase and paste this. It is the same text every time, and it also continues a phase that stopped halfway:

```text
project-docs/STATUS.md poro. "Next" e je phase ache, tar prompt file project-docs/prompts/ theke kholo ar oi file-er box-er prompt hubohu follow kore phase-ta shesh koro.
```

| Phase | What it builds |
|---|---|
| `P01-foundation.md` | repo, tools, local CI, database, and an empty shell for every panel |
| `P02-backend-….md` … | database tables, business rules and API, one domain group per phase |
| `P0x-panel-….md` … | **one panel completely**: public website, user panel, admin panel… (a large panel is split into parts) |
| `PNN-launch.md` | full tests, security and speed checks, production deploy, launch report |

You can use a different agent for backend and frontend phases: see [Tip 2](#tip-2-use-the-best-agent-for-each-phase).

How many phases you get depends on the size of the project:

| Size | Roughly | Phases |
|---|---|---|
| Small | up to 5 data tables, 12 screens, 1–2 panels | 4–5 |
| Medium | up to 12 tables, 30 screens, 2–4 panels | 7–10 |
| Large | more than that | 11–16 |

The agent works on its own until every "Done when" box of the phase is true. At the end it shows the evidence for each check, updates `STATUS.md`, commits, pushes `main`, and names the next prompt. You can also open `project-docs/prompts/` and paste the box from the next file yourself.

## Step 4: Prompt 3, change something or add a feature

Use this any time after the plan exists, also in the middle of building:

```text
website-project-skill use koro. Change request: <ki change ba notun feature chan>
```

The agent saves it as `project-docs/changes/CR-###.md`, shows the impact (docs, phases, cost, time), asks you before anything that changes cost, scope or brand, updates the docs and adds new phases. Finished phases are never edited.

## Pro tips: better results with more than one AI agent

These steps are optional, but they catch gaps before they turn into bugs. The models named here are examples; use the ones that work best for you.

### Tip 1: audit the plan before you build

Do this after Step 2 and before you paste Prompt 2. One agent writes the plan, a **different** agent audits it, and the first one fixes it. A second model often sees what the first one missed.

| # | Do this | Agent (example) |
|---|---|---|
| 1 | Create the plan with Prompt 1 | Claude Code (Opus 5.5) |
| 2 | Audit the whole plan and write a report | Antigravity (Gemini) |
| 3 | Update the plan from the report | Claude Code (Opus 5.5) |
| 4 | Check that every finding was fixed correctly; repeat 3 and 4 until nothing is open | Antigravity (Gemini) |
| 5 | Optional: settle the assumptions and Owner items | Claude Code (Opus 5.5), new session |
| 6 | Final audit | Claude Code (Opus 5.5), new session |

**2. Audit** (the report stays outside `project-docs/`, so the traceability check doesn't read it):

```text
project-docs/ er sob document ar prompts/ er sob prompt poro, tarpor puro plan-er full audit koro. Gap, bug, conflict, missing requirement, security ar legal risk khujo. Kono project file change korba na. Report ta project root-e plan-audit.md file-e lekho: protita finding-er number, severity (High/Medium/Low), file, problem ar suggested fix.
```

**3. Update the plan:**

```text
website-project-skill use koro. plan-audit.md te onno ekta AI agent-er audit report ache. Protita finding age project-docs/ er sathe verify koro. Thik hole related sob document ar prompt update koro, bhul hole karon likho. Cost, scope, legal ba brand change hole age amake MCQ koro. Sheshe trace-check chalao ar plan-audit.md te protita finding-er pashe Fixed / Rejected (karon) likho.
```

**4. Check the fixes:**

```text
plan-audit.md er finding gulo onujayi project-docs/ update kora hoyeche. Protita finding abar check koro: thik vabe fix hoyeche kina, Rejected-er karon thik kina, ar update korte giye notun kono gap ba conflict hoyeche kina. Result plan-audit.md te lekho. Onno kono file change korba na.
```

**5. Settle assumptions and Owner items** (optional):

```text
website-project-skill use koro. CEO, Legal, Finance ar Marketing team-er role niye project-docs/ er sob assumption (ASM-) ar Owner-er decision-er opekkhay thaka item review koro. Jegulo source diye nishchit kora jay segulo final koro. Jegulo nishchit na ba amar decision lagbe segulo ⭐ recommendation soho MCQ kore amake jiggesh koro. Amar answer paoar por document final koro ar trace-check chalao.
```

The agent can prepare legal text, but it is not a lawyer: have the legal pages reviewed before launch.

**6. Final audit:** open a new session and paste the audit prompt (2) again. When no High or Medium finding is left, delete `plan-audit.md` and start with Prompt 2.

### Tip 2: use the best agent for each phase

Backend and frontend have separate prompt files, and the file name tells you which is which. So you can give each phase to the agent that is best at it:

| Prompt file | Type of work | Agent (example) |
|---|---|---|
| `P0x-backend-….md` | Backend: database, business rules, API | Claude Code (Opus 5.5) |
| `P0x-panel-….md` | Frontend: screens and user flows | Claude Code (Sonnet 5.5) |
| `P01-foundation.md`, `PNN-launch.md` | Both, plus setup, security and deploy | Your strongest agent |

Look at **Next** in `project-docs/STATUS.md`, open a new session with the agent you want for that phase, and paste Prompt 2. Run the phases in order, one at a time: every agent reads the same `STATUS.md` and `AGENTS.md`, so the next one continues where the last one finished.

## Your part as the Owner

The agent stops and asks you only for things it must not do alone:
- spending money, or creating an account (hosting, domain, email or payment service)
- putting a secret into `.env` (you type it there yourself; secrets are never asked for in the chat)
- the first production deploy, DNS changes, and destructive changes to non-local data
- sending real messages to real people

Everything waiting for you is listed under **"Waiting for the Owner"** in `project-docs/STATUS.md`.

## What it builds with

| Part | Options (you choose in the MCQ rounds, each with a ⭐ recommendation) |
|---|---|
| Frontend | always React 19 + Vite + Tailwind v4 from `ui-design-system` |
| Backend | Node.js + TypeScript, PHP Laravel, Supabase, or none for a content site |
| Database | PostgreSQL, MySQL/MariaDB, or Supabase Postgres |
| Hosting | Vercel/Netlify + Render/Railway (auto-deploy on push), a VPS, or cPanel with SSH access |
| Site language | English, Bangla, or both with a toggle |

## Testing and GitHub

- **All checks run on your computer.** While building, `npm run ci:quick` (a few minutes): lint, unit and API tests with a coverage check, and the build with a bundle-size budget. There are no GitHub Actions.
- **Browser tests and the full CI run only at the end, in the Launch phase** (`npm run ci:launch`): every browser test of every panel with an accessibility scan and a console-error check, a dependency audit, Lighthouse and a load test. The panel phases write the browser tests but don't run them. If something fails, all failures are fixed together and `npm run ci:failed` repeats only the failed browser tests.
- **Only the `main` branch is used.** A git pre-push hook blocks the push unless the quick check passed on exactly that code. Once the site is live, a push needs the full CI, because it changes the live site.
- **Production** updates from `main`: the host deploys automatically when you push (Vercel, Netlify, Render, Railway), or `npm run deploy` deploys over SSH (VPS, or cPanel with SSH access).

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
├─ .githooks/pre-push          blocks a push until the checks passed
├─ docker-compose.yml          local databases (dev, test, e2e)
└─ .env.example                every setting, no real values (.env is never committed)
```

Product code never goes inside `.claude/skills/`: the needed library files are copied into `web/src/`. The full layout is in [`folder-structure.md`](.claude/skills/website-project-skill/references/product/folder-structure.md).

Check traceability yourself any time:

```powershell
node .claude/skills/website-project-skill/scripts/trace-check.mjs project-docs
```

## Browse the component library

See every component, block and template live before or while you plan:

```powershell
cd .claude/skills/ui-design-system/library; npm install; npm run dev
```

Open `http://localhost:5173`. Ctrl+K searches all 178 sections; the 4 full templates (tools website, user admin, storefront, super admin) are under **Page Templates**. The searchable list is in [`catalog.md`](.claude/skills/ui-design-system/references/catalog.md).

## Use the skills in an existing project

Copy `.claude/skills/` (both skills, together) into your project's `.claude/` folder. To use them in every project, copy them into your user skills folder instead:

```powershell
Copy-Item .\.claude\skills\* "$env:USERPROFILE\.claude\skills" -Recurse -Force
```

Always copy **both** skills side by side: `website-project-skill` reads `../ui-design-system/`.

## Update to a new version

New versions are listed under [Releases](https://github.com/rslivecode/ai-website-maker/releases). To update a project, replace its `.claude/skills/` folder with the one from the new version. Your `project-docs/` and code are not touched, and prompt files already written keep their text; change requests and new plans use the new version.

## Troubleshooting

| Problem | Fix |
|---|---|
| The agent stopped in the middle of a phase | Open a new session and paste Prompt 2. It continues from "Stopped mid-phase" in `STATUS.md`. |
| `git push` is blocked | The check failed. Ask the agent: "npm run ci:quick fail korche, thik koro". After launch the push needs `npm run ci:launch`: "npm run ci:launch chalao, sob fail ekshathe thik koro, tarpor npm run ci:failed diye check koro". |
| Browser tests are slow | Ask the agent to check them against "Rules for every E2E test" in `.claude/skills/website-project-skill/references/product/local-ci.md` (parallel workers, own data, no fixed waits). |
| You don't know which phase is next | Open `project-docs/STATUS.md` and look at **Next**. |
| You want to change the plan after building started | Use Prompt 3, not Prompt 1. |
| The agent doesn't use the skill | Check that the folder you opened contains `.claude/skills/`, and start the prompt with `website-project-skill use kore…`. |
