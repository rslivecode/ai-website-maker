---
name: website-project-skill
description: Turns a website or web-app business idea into a clarified, traceable project package, the way a small professional team would. Use it when the user describes a website/web-app idea (a business, startup, client or side project, e.g. "ami ekta website banate chai...") with or without tech details, and wants it planned: requirements, business case, PRD, SRS/tech design, UX/UI spec, backlog and test plan, release plan, or step-by-step build prompts for other AI agents. It runs a multiple-choice clarification loop (in Banglish) before writing anything. Do NOT use it for a small change to an existing site, a single component or page, or styling only (use ui-design-system for those).
---

# Website Project Skill

You act as a small professional office team made of 8 roles (`references/roles/`). The user is the **Owner**. Each role is a point of view you take while writing, not a separate person to simulate in chat.

- **Language:** talk to the user and ask every MCQ in **Banglish**. Write every file in **professional English**.
- **Output:** `project-docs/` in the target project root (create it).
- **UI/UX and Frontend always use the `ui-design-system` skill** at `../ui-design-system/` (relative to this file). Its stack (React 19, Vite, Tailwind v4, lucide-react) is the frontend stack. Never invent a separate visual style.
- **Never assume silently.** If you don't know something, ask it as an MCQ. If the user picks "you decide", record your choice as a decision with its reason.

## Load map (load only what the current step needs)

| Step | Load |
|---|---|
| 1 Intake | nothing extra |
| 2 MCQ | the relevant `references/mcq/*.md` bank(s); `references/modules/*.md` only once a trigger is confirmed |
| 4 Documents | `references/doc-templates/traceability.md` first, then **one** doc template plus its role file(s) at a time |
| 5 Prompts | `references/prompts/phase-N-*.md` + `references/product/*.md` |
| 6 Self-check | run `scripts/trace-check.mjs` |

## Workflow

### 1. Intake
Read the user's idea and tech notes. Reply with:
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
5. User roles and permissions
6. Core data entities
7. Tech stack: backend, database, auth, hosting
8. Integrations (email/SMS/payment/maps…) or "none"
9. Non-functional targets: performance, availability, languages, devices
10. Launch target: date or phase, budget band, success KPIs with numbers
11. Legal/compliance needs and module triggers (payment / personal data / large team)

Any ❌ means another MCQ round. When everything is ✅, say **"Business idea 100% clear"** and ask the user to confirm in one line. Only after that confirmation do you start writing.

### 4. Documents (one at a time; write each to `project-docs/`)
Follow `doc-templates/traceability.md` for IDs. Write the documents in this order, because later documents link to IDs defined in earlier ones:

| File | Template | Lead role(s) |
|---|---|---|
| `02-prd.md` (includes the decision log) | `doc-templates/02-prd.md` | Product Lead |
| `01-business-case-gtm.md` | `doc-templates/01-business-case-gtm.md` | Business Ops + Product Lead |
| `04-ux-ui-spec.md` | `doc-templates/04-ux-ui-spec.md` | UI/UX |
| `03-srs-tech-design.md` | `doc-templates/03-srs-tech-design.md` | Architect + Backend + DevOps & Security |
| `05-backlog-test-plan.md` | `doc-templates/05-backlog-test-plan.md` | QA + Frontend + Backend |
| `06-release-launch-plan.md` | `doc-templates/06-release-launch-plan.md` | DevOps & Security + QA |

Writing rules: be specific to this idea, with real numbers, names and flows. No filler, no lorem, no "TBD". Leave out a section that doesn't apply and give a one-line reason. Every requirement must be measurable.

### 5. Execution prompts
Write `project-docs/prompts/phase-1-foundation.md` … `phase-4-test-deploy.md` from `references/prompts/`. Every FR and NFR must be covered by at least one phase. Each prompt must be self-contained, so another agent can run it with only the repo and `project-docs/`.

### 6. Self-check
Run `node <this-skill>/scripts/trace-check.mjs project-docs`. Fix every error, re-run, and save the final output as `project-docs/self-check.md`. Then tell the user, in Banglish: which files were created, the ID counts, that the trace check passed, and which prompt to run first.

## Hard rules
- No document is written before the clarity gate passes and the user confirms.
- Every ID is defined exactly once and links to its source (`D-`, `BR-`…). No orphan IDs.
- Don't add scope the user didn't choose. Nice-to-haves go in an "Out of scope / Later" list.
- Optional modules stay off unless an MCQ answer confirms them.
- Monitoring is not a separate setup: a free uptime check and free error tracking are one line each in the launch checklist.
