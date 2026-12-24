# Template: 06 · Release & Launch Plan

Lead: DevOps & Security · With: QA · Uses: `product/local-ci.md`, `product/quality-bar.md`, `product/launch-report.md`.

```markdown
# <Project> — Release & Launch Plan
<header line>

## 1. Branching & versioning
- Only `main`. No other branches, no pull requests, no GitHub Actions. Commit after each task: `feat(P04): … — FR-005`. SemVer tag `v1.0.0` at launch.

## 2. Local CI and deploy
| Stage | Trigger | Steps | Blocks |
| Quick check | every task | `npm run ci:quick`: lint → unit + integration → build → bundle budget | next task |
| Spec check | every task with E2E | `npm run e2e -- <spec>` (parallel, fresh `app_e2e`) | the commit |
| Phase CI | once at the end of every phase | `npm run ci`: quick steps → e2e + axe (this phase's specs + one `@smoke` flow per panel) → audit | the phase |
| Launch CI | Launch phase | `npm run ci:launch`: quick steps → every E2E test → audit → Lighthouse → load test | the production deploy |
| After a failure | a failed phase or launch CI | `npm run ci:failed`: quick steps → only the failed E2E tests → the steps not reached | the phase or the deploy |
| Pre-push | git pre-push hook | `ci.mjs --verify`: passes at once if CI passed on this exact code (docs-only commits allowed), else runs it | the push |
| Deploy production | push to `main` after launch approval | <host auto-deploy, or `npm run deploy`>: backup DB → migrate → deploy → `npm run smoke -- <url>` | — |
<Name the actual host and how it deploys (D-0xx). Before the Owner approves the first deploy, production is not connected.>

## 3. Environments & secrets
| Variable | local `.env` | production (host settings) | Who sets it |

## 4. Deploy procedure (production)
<Numbered steps for this host, incl. the one-time setup the Owner does, pre-deploy DB backup and the smoke check URLs.>

## 5. Rollback
- Trigger: smoke test fails, error rate spike, or a Critical defect within 24 h.
- Code: `git revert <commit>` and push to `main` (redeploys), or the host's "redeploy previous" button.
- API: same as code. DB: migrations are backward-compatible (expand → contract); restore from the pre-deploy backup only for data corruption.
- Rehearsal: once before the public announcement, redeploy the previous version and then forward again (evidence in the launch report).

## 6. Launch checklist
| # | Item | Owner | Done |
| 1 | All Must TCs green in `npm run ci:launch` (output summary) | QA | ☐ |
| 2 | Production domain + HTTPS + HSTS verified | DevOps | ☐ |
| 3 | DB backup automated + one restore tested | DevOps | ☐ |
| 4 | Rollback rehearsed | DevOps | ☐ |
| 5 | Free uptime check on `/` and `/api/v1/health` (e.g. UptimeRobot) | DevOps | ☐ |
| 6 | Free-tier error tracking on web + API (e.g. Sentry) | DevOps | ☐ |
| 7 | Privacy Policy + Terms live (doc 07 §7, reviewed by the Owner) | Business Ops | ☐ |
| 8 | Analytics events firing (PRD §9) | Product Lead | ☐ |
| 9 | Support channel live, FAQ published (doc 07 §6) | Business Ops | ☐ |
| 10 | Launch report signed off by Owner | Owner | ☐ |

## 7. Launch report
<Pointer: `project-docs/launch-report.md`, created in the Launch phase from `product/launch-report.md`.>
```
