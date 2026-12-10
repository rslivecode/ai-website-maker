# ai-website-maker

Two [Claude Code](https://claude.com/claude-code) skills that take a website idea from a rough description to a clarified, traceable plan and a working UI foundation.

| Skill | What it does |
|---|---|
| **`website-project-skill`** | You describe a website or web-app idea. The agent asks multiple-choice questions (Banglish) until the idea is 100% clear, then writes 6 professional documents (Business Case & GTM, PRD, SRS & Tech Design, UX/UI Spec, Backlog & Test Plan, Release & Launch Plan) with traceable IDs (BR → FR/NFR → AC → US → TC), and 4 phase-by-phase execution prompts (Foundation, Backend, Frontend, Test/CI/CD/Deploy) for other AI agents. A bundled script checks that every requirement is traced to a test. |
| **`ui-design-system`** | React 19 + Vite + Tailwind v4 design system with 178+ ready components, blocks and 4 full page templates (tools site, user admin, storefront, super admin). `website-project-skill` uses it for all UI/UX and frontend work. |

## Use it

The skills live in `.claude/skills/`, which Claude Code reads automatically. No install step.

**Start a new project from this repo**

```powershell
git clone https://github.com/rslivecode/ai-website-maker.git my-website
cd my-website
claude
```

Then write your idea in the chat:

```
website-project-skill use koro.

Idea: ...
Kar jonno: ...
Main kaj: ...
Tech: ...
Budget/Time: ...
```

**Add the skills to an existing project**

Copy the folder `.claude/skills/` (both skills, together) into your project's `.claude/` folder. To use them in every project, copy the two skill folders into `~/.claude/skills/` instead.

```powershell
Copy-Item .\.claude\skills\* "$env:USERPROFILE\.claude\skills" -Recurse -Force
```

> Always copy **both** skills side by side. `website-project-skill` reads `../ui-design-system/`.

## What you get

Documents and prompts are written to `project-docs/` in your project:

```
project-docs/
  01-business-case-gtm.md   02-prd.md   03-srs-tech-design.md
  04-ux-ui-spec.md          05-backlog-test-plan.md   06-release-launch-plan.md
  prompts/phase-1-foundation.md … phase-4-test-deploy.md
  self-check.md             (trace check result)
```

Run the prompts one by one, in order, in separate agent sessions. Check each phase's "Done when" list before starting the next.

Check traceability yourself any time:

```powershell
node .claude/skills/website-project-skill/scripts/trace-check.mjs project-docs
```

## Layout

```
.claude/skills/
  website-project-skill/   SKILL.md, references/ (roles, mcq, doc-templates, product, prompts, modules), scripts/
  ui-design-system/        SKILL.md, references/, library/ (runnable source: npm install && npm run dev)
```
