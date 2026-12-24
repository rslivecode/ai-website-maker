# Prompt template: Launch phase (last)

Wrap it in the frame from `common.md` and save it as `project-docs/prompts/PNN-launch.md`. All checks run locally. Production updates from `main` (host auto-deploy) or through `npm run deploy`.

````markdown
# {{PNN}} · Launch — {{Project}}
Copy everything inside the box below and paste it to your AI agent in a NEW session.

```text
{{opening from common.md}}

GOAL
Prove the whole site works across panels, harden it, put it in production after my approval, and write the launch report with evidence.

COVERS
NFR: {{NFRs verified here: performance, availability, backup, security headers, a11y, SEO}} · AC: all · TC: {{cross-panel E2E, perf, security TC IDs}}

READ FIRST
- project-docs/05-backlog-test-plan.md Part B (all TCs, exit criteria)
- project-docs/06-release-launch-plan.md (all)
- project-docs/03-srs-tech-design.md §2 Environments, §6 Security
- .claude/skills/website-project-skill/references/product/launch-report.md

TASKS
1. This is the first run of every panel's E2E tests together, so expect failures from later phases that changed shared code: fix the code, not the test. Cross-panel E2E not yet covered: {{FLOW IDs}}, following "Rules for every E2E test" in local-ci.md (each passes --repeat-each=3). Every Must TC is automated and passes.
2. Performance: install autocannon, then e2e/load.mjs exactly as in local-ci.md (it starts and stops its own API server, signs in with the saved E2E session and computes p95 itself) for {{endpoints}} per {{NFR IDs}} against the local production build with seed data; make sure lighthouserc.cjs covers {{routes}}. Both run in npm run ci:launch (local-ci.md), not in the pre-push hook.
3. Security: headers (HSTS, CSP baseline, X-Content-Type-Options, Referrer-Policy), CORS allow-list, cookie flags, rate limits; check with curl -I. Re-run npm audit.
4. Production setup for {{host, D-0xx}} as in doc 06 §2–§4. Everything that needs an account, a payment, a domain or a secret goes under "Waiting for the Owner" with exact click-by-click steps, and you STOP and ask before the first production deploy. If the host doesn't auto-deploy (VPS, cPanel), create scripts/deploy.mjs and the "deploy" script in package.json exactly as in local-ci.md, add DEPLOY_SSH, DEPLOY_PATH, DEPLOY_URL, DEPLOY_API_URL and DEPLOY_BACKUP_CMD to .env.example, and list the server setup under "Waiting for the Owner".
5. After my "yes": deploy (push to main, or npm run deploy), run npm run smoke -- {{production URL}}, tag v1.0.0 and push the tag.
6. Operations: free uptime check on / and /api/v1/health, free-tier error tracking on web and api, daily DB backup plus one restore test, one rollback rehearsal as in doc 06 §5. Steps only the Owner can do go under "Waiting for the Owner".
7. Write project-docs/launch-report.md from launch-report.md: every AC and NFR with target, actual, pass/fail and evidence.

RULES
- Never weaken a test. A failure means fix the code, or log a defect with its severity in the launch report.
- Never put secret values in the repo, the report or the chat.

DONE WHEN (every box needs evidence)
[ ] npm run ci:launch passes (all CI steps with every E2E test of every panel + Lighthouse + load test; after a failure, npm run ci:failed); 100% of Must TCs pass; 0 open Critical or High defects.
[ ] Production serves the latest main and the smoke test is green (or the deploy is listed under "Waiting for the Owner").
[ ] Backup restore test and rollback rehearsal are recorded.
[ ] launch-report.md lists every AC and NFR with evidence; result is GO, or NO-GO with reasons.
[ ] Doc 06 §6 launch checklist is ticked, or each open item is under "Waiting for the Owner".

{{closing from common.md, with the Launch last line}}
```
````
