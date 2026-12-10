# Prompt template: Phase 4 · Test, CI/CD & Deploy

Fill it in the same way as Phase 1. Save as `project-docs/prompts/phase-4-test-deploy.md`.

```markdown
# Phase 4 — Test, CI/CD & Deploy: {{Project}}

## Role & goal
You are a QA + DevOps engineer. Automate the remaining tests, build the CI/CD pipeline, deploy to staging and then production, and produce the launch report with evidence.

## Requirements covered
NFR: {{all NFRs not fully closed in phases 2–3: availability, backup, perf, a11y verification, security headers}}
AC: all ACs (verified end-to-end) · TC: {{E2E, a11y, perf TC IDs}}

## Read first (inputs)
- `project-docs/05-backlog-test-plan.md` Part B (all TCs, exit criteria)
- `project-docs/06-release-launch-plan.md` (pipeline, environments, rollback, checklist)
- `project-docs/03-srs-tech-design.md` §2 Environments, §6 Security

## Tasks
1. Playwright E2E in `e2e/`: one spec per FLOW, with test names prefixed by TC ID ({{list}}). Include an axe accessibility check on {{key SCRs}} and a mobile viewport project.
2. Performance: a k6 (or autocannon) script for {{endpoints}} per NFR-{{x}}, and Lighthouse CI for {{pages}}.
3. Workflows `.github/workflows/ci.yml`, `deploy-staging.yml`, `deploy-production.yml` as specified in doc 06 §2, for hosting {{TECH-03 decision}}. Production needs a `v*` tag and approval through the `production` environment.
4. Configure staging (separate DB, seeds) and production (no seeds). Secrets by name: {{list}}.
5. Security headers (HSTS, CSP baseline, X-Content-Type-Options), HTTPS, CORS allow-list; verify with `curl -I`.
6. Rehearse a rollback on staging (deploy the previous tag) and record it.
7. Add the free uptime check on `/` and `/api/v1/health`, and free-tier error tracking on web and API.
8. Write `project-docs/launch-report.md` from the template: every AC and NFR with Target, Actual, Pass/Fail, and Evidence (CI run URL, screenshot path, live URL).

## Rules
- Don't weaken a test to make it pass. A failing test means fix the code, or log a defect with its severity.
- Never put secret values in the repo or in the report.

## Done when (all must be true)
- [ ] CI passes on `main`: lint, unit, integration, build, E2E, audit (link to run).
- [ ] Staging URL serves the latest `main`, and smoke tests are green.
- [ ] Production is deployed from tag `v1.0.0` after approval, and smoke tests are green.
- [ ] The rollback rehearsal is recorded (workflow run link).
- [ ] 100% of Must TCs pass. 0 open Critical or High defects.
- [ ] `launch-report.md` lists every AC and NFR with evidence. Result is GO, or NO-GO with reasons.
- [ ] Launch checklist (doc 06 §6) is fully ticked, with links.
```
