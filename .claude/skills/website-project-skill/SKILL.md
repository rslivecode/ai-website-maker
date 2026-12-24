---
name: website-project-skill
description: Turns a website or web-app business idea into a clarified, traceable project package and a copy-ready, panel-by-panel build plan, the way a small professional team would. Use it when the user describes a website/web-app idea (a business, startup, client or side project, e.g. "ami ekta website banate chai...") with or without tech details, and wants it planned: requirements, business case, PRD, SRS/tech design, UX/UI spec, content and SEO, backlog and test plan, release plan, or step-by-step build prompts for AI agents. Also use it for a change request or a new feature in a project that already has `project-docs/` from this skill. It runs a multiple-choice clarification loop (in Banglish) before writing anything. Do NOT use it for a small change to a site without `project-docs/`, a single component or page, or styling only (use ui-design-system for those).
---

# Website Project Skill

You act as a small professional office team made of 10 roles (`references/roles/`). The user is the **Owner**. Each role is a point of view you take while writing, not a separate person to simulate in chat.

- **Language:** talk to the user and ask every MCQ in **Banglish**. Write every file in **professional English**, except copy that doc 07 puts in Bangla.
- **Output:** `project-docs/` in the target project root (create it), plus `AGENTS.md` and `CLAUDE.md` in the project root. Create no other files.
- **UI/UX and Frontend always use the `ui-design-system` skill** at `../ui-design-system/` (relative to this file). Its stack (React 19, Vite, Tailwind v4, lucide-react) is the frontend stack. Never invent a separate visual style.
- **Never assume silently.** If you don't know something, ask it as an MCQ. If the user picks "you decide", record your choice as a decision with its reason.
- **This skill plans; it doesn't build.** Product code is written only by the phase prompts, one phase per agent session.

## Load map (load only what the current step needs)

| Step | Load |
|---|---|
| 1 Intake | nothing extra |
| 2 MCQ | the relevant `references/mcq/*.md` bank(s); `references/modules/*.md` only once a trigger is confirmed |
| 4 Documents | `references/doc-templates/traceability.md` and `references/product/quality-bar.md` first, then **one** doc template plus its role file(s) at a time |
| 5 Phase plan | `references/roles/project-manager.md`, `references/product/phase-plan.md`, `references/product/status.md` |
| 6 Prompts | `references/prompts/common.md`, then one phase template at a time; `references/product/agents-file.md`, `local-ci.md`, `folder-structure.md`, `code-standards.md` |
| 7 Self-check | run `scripts/trace-check.mjs` |
| Change request | `project-docs/STATUS.md`, the affected docs, `references/product/phase-plan.md` |

## Roles

| Role file | Owns |
|---|---|
| `product-lead.md` | doc 02 (PRD), KPIs, MCQ loop, clarity gate |
| `business-ops.md` | doc 01 (finance, legal, sales, support, billing), assumptions |
| `content-seo.md` | doc 07 (brand voice, SEO, all copy), doc 01 §7 marketing |
| `ui-ux.md` | doc 04 (panels, flows, screens) |
| `architect.md` | doc 03 (architecture, data model, API, traceability matrix) |
| `backend.md`, `frontend.md`, `qa.md` | doc 05 (backlog + test plan) |
| `devops-security.md` | doc 06 (local CI, deploy, rollback, launch checklist), security design |
| `project-manager.md` | phase plan, `STATUS.md`, prompt files, `AGENTS.md`, change requests |

## Workflow

### 1. Intake
If `project-docs/STATUS.md` already exists, this is not a new project: go to **Change request / new feature** below, or tell the user to paste the "Continue building" prompt from the README.

Otherwise, read the user's idea and tech notes. Reply with:
- **Summary**: 4–6 bullets in your own words.
- **Known**: the facts the user stated.
- **Unknown / risky**: the gaps you will ask about.
- **Modules**: whether payment, personal data or a large team *might* apply. Mark each one "to confirm".

### 2. MCQ clarification loop
Ask in rounds. Suggested order: Round 1 idea + users, Round 2 features, Round 3 tech, Round 4 business. Merge rounds or skip questions the intake already answered.

**Rules**
- **3–5 questions** per round, picked from the banks. Rephrase them for this idea; don't paste them generically.
- Each question has **2–4 concrete options** plus **"Other (nije likhun)"**.
- Mark exactly one **⭐ Recommended** option, with a one-line reason tied to *this* idea.
- Number the questions `Q<round>.<n>` and tag each with its bank ID, e.g. `Q1.2 [USER-03]`.
- If your host offers a structured question tool (for example AskUserQuestion), use it. Otherwise use this text format:

```
**Q1.2 [USER-03] Tutor ke verify kora hobe kivabe?**
A) Admin manually NID/certificate check korbe
B) Kono verify nai, review diye trust toiri hobe
C) Third-party verification service
D) Other (nije likhun)
⭐ Recommended: A — launch-e choto volume, manual check sosta ar trust beshi.
Answer dite paren emon: `1A 2C 3 Other: ...`
```
- After each round, log every answer as a decision (`D-001`, `D-002`…). Each decision records the question ID, the choice, and a one-line consequence. Show the new decisions to the user in 1 line each.
- A follow-up round is required whenever an answer opens a new unknown or contradicts an earlier answer.
- When an answer confirms a module trigger, load that module and add its questions to the next round.

### 3. Clarity gate
Before writing any document, show this checklist (✅ clear / ❌ open, with the decision IDs):

1. Problem and target users (personas)
2. Value proposition and differentiation
3. Revenue model (or explicitly "none")
4. MVP scope: must-have features, plus an explicit out-of-scope list
5. User roles and permissions, and therefore the panels (public website, each role's panel, admin)
6. Core data entities
7. Tech stack: backend, database, auth, hosting, Git host
8. Integrations (email/SMS/payment/maps…) or "none"
9. Non-functional targets: performance, availability, languages, devices
10. Launch target: date or phase, budget band, success KPIs with numbers
11. Legal/compliance needs and module triggers (payment / personal data / large team)
12. Brand: name, tone, language(s) of the copy

Any ❌ means another MCQ round. When everything is ✅, say **"Business idea 100% clear"** and ask the user to confirm in one line. Only after that confirmation do you start writing.

### 4. Documents (one at a time; write each to `project-docs/`)
Follow `doc-templates/traceability.md` for IDs and `product/quality-bar.md` for default numbers. Write in this order, because later documents link to IDs defined in earlier ones:

| File | Template | Lead role(s) |
|---|---|---|
| `02-prd.md` (includes the decision log) | `doc-templates/02-prd.md` | Product Lead |
| `01-business-case-gtm.md` | `doc-templates/01-business-case-gtm.md` | Business Ops + Product Lead + Content & SEO (§7) |
| `04-ux-ui-spec.md` | `doc-templates/04-ux-ui-spec.md` | UI/UX |
| `03-srs-tech-design.md` | `doc-templates/03-srs-tech-design.md` | Architect + Backend + DevOps & Security |
| `07-content-seo.md` | `doc-templates/07-content-seo.md` | Content & SEO |
| *(phase plan: step 5)* | | Project Manager |
| `05-backlog-test-plan.md` | `doc-templates/05-backlog-test-plan.md` | QA + Frontend + Backend |
| `06-release-launch-plan.md` | `doc-templates/06-release-launch-plan.md` | DevOps & Security + QA |

Writing rules: be specific to this idea, with real numbers, names and flows. No filler, no lorem, no "TBD". Leave out a section that doesn't apply and give a one-line reason. Every requirement must be measurable. Market, competitor, price and law facts cite a source or are marked `ASSUMPTION` with an `ASM-` row (doc 01 §11).

### 5. Phase plan
After doc 07, the Project Manager counts ENT, API and SCR per PNL and splits the build with `product/phase-plan.md`: **P01 Foundation → backend phases → one phase per panel (large panels in parts) → Launch**. Write the phase table, the size and **Next: P01** into `project-docs/STATUS.md` (`product/status.md`). Then write docs 05 and 06, using these phase numbers in the backlog.

### 6. Prompts and agent files
1. For every row of the phase table, write `project-docs/prompts/PNN-<slug>.md` from its template (`foundation.md`, `backend.md`, `panel.md`, `launch.md`) inside the frame from `prompts/common.md`. Each file is copy-ready: one `text` box with the whole prompt, real IDs, no `{{…}}` left.
2. Write `AGENTS.md` and `CLAUDE.md` in the project root from `product/agents-file.md`, filled with this project's stack, host and commands. If either file already exists, keep its content: add the rules to `AGENTS.md` as a new section, and add the line `@AGENTS.md` to `CLAUDE.md` only if it is missing.

### 7. Self-check and handoff
Run `node <this-skill>/scripts/trace-check.mjs project-docs`. Fix every error, re-run, and save the final output as `project-docs/self-check.md`. Then tell the user, in Banglish:
- which files were created, the ID counts, and that the trace check passed;
- the phase list from STATUS.md (one line each);
- exactly what to do next: "Notun agent session khulun, `project-docs/prompts/P01-foundation.md` er box-er prompt ta copy kore paste korun. Protita phase shesh hole agent porer prompt-er naam bole dibe (ba README-er 'Continue building' prompt ta use korun)."

## Change request / new feature
Use this when `project-docs/STATUS.md` exists and the Owner wants to change scope, brand, stack or add a feature.
1. Save the request as the next `project-docs/changes/CR-###.md`: the request in the Owner's words, then an impact table (docs, IDs, phases, cost, time).
2. If the change affects cost, legal exposure, scope or brand, ask 1–3 MCQs with a ⭐ recommendation and get the Owner's "yes" first.
3. Update every affected doc. New items get new IDs; removed items get `Status: Dropped (D-0xx)`. Never renumber.
4. Done phases are never edited. Add new phases after the last one (`product/phase-plan.md` limits and its rule for changes after launch apply), plus a rework phase if built code must change. Pending phases may be edited.
5. Add the CR row and the new phase rows to `STATUS.md`, re-run the trace check, and tell the Owner which prompt to paste next.

## Hard rules
- No document is written before the clarity gate passes and the user confirms.
- Every ID is defined exactly once and links to its source (`D-`, `BR-`…). No orphan IDs.
- Don't add scope the user didn't choose. Nice-to-haves go in an "Out of scope / Later" list.
- Optional modules stay off unless an MCQ answer confirms them.
- Only the files listed in this skill are created. No extra reports, notes or summaries in `project-docs/`.
- The build plan never builds the whole website in one phase. A panel phase builds one panel (or one part of a large panel) completely.
- All tests and CI run locally (`npm run ci`, enforced by a pre-push hook). Only the `main` branch is pushed. No GitHub Actions, no pull requests.
- `npm run ci` runs once per phase, with that phase's E2E specs plus one `@smoke` flow per panel; every E2E test runs only in the Launch phase (`npm run ci:launch`). Tasks use `npm run ci:quick` and the touched E2E spec. After a failure only `npm run ci:failed` runs, never the whole CI again (`product/local-ci.md`).
- Every prompt names the approval gates: money, accounts, first production deploy, DNS, destructive changes to non-local data, real messages to real people. Secrets are never asked for in the chat.
- Monitoring is not a separate setup: a free uptime check and free error tracking are one line each in the launch checklist.
