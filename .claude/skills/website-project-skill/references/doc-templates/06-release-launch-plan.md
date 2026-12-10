# Template: 06 · Release & Launch Plan

Lead: DevOps & Security · With: QA · Uses: `product/ci-cd.md`, `product/launch-report.md`.

```markdown
# <Project> — Release & Launch Plan
<header line>

## 1. Branching & versioning
- Trunk-based: short feature branches → PR → `main`. Conventional commits. SemVer tags `vX.Y.Z`.

## 2. CI/CD pipeline
| Stage | Trigger | Steps | Blocks on failure |
| CI | every PR + push to main | install → lint → unit → API integration → build → e2e (Playwright) → audit | merge |
| Deploy staging | merge to `main` | build → migrate staging DB → deploy web + API → smoke test | — |
| Deploy production | tag `v*` + Owner approval (GitHub environment) | same artefact → backup DB → migrate → deploy → smoke test | — |
<Name the actual hosts and secrets (names only, never values).>

## 3. Environments & secrets
| Secret name | staging | production | Stored in |

## 4. Deploy procedure (production)
<Numbered steps, incl. pre-deploy DB backup and post-deploy smoke checks (URLs).>

## 5. Rollback
- Trigger: smoke test fails, error rate spike, or a Critical defect within 24 h.
- Web: redeploy the previous tag (host "instant rollback" or re-run workflow on previous tag).
- API: redeploy previous tag. DB: migrations are backward-compatible (expand → contract); restore from the pre-deploy backup only for data corruption.
- Rehearsal: rollback tested once on staging before launch (evidence in the launch report).

## 6. Launch checklist
| # | Item | Owner | Done |
| 1 | All Must TCs green on staging (CI run link) | QA | ☐ |
| 2 | Production domain + HTTPS + HSTS verified | DevOps | ☐ |
| 3 | DB backup automated + one restore tested | DevOps | ☐ |
| 4 | Rollback rehearsed on staging | DevOps | ☐ |
| 5 | Free uptime check on `/` and `/api/v1/health` (e.g. UptimeRobot) | DevOps | ☐ |
| 6 | Free-tier error tracking on web + API (e.g. Sentry) | DevOps | ☐ |
| 7 | Privacy Policy + Terms live | Business Ops | ☐ |
| 8 | Analytics events firing (PRD §9) | Product Lead | ☐ |
| 9 | Support channel live, FAQ published | Business Ops | ☐ |
| 10 | Launch report signed off by Owner | Owner | ☐ |

## 7. Launch report
<Pointer: `project-docs/launch-report.md`, created in Phase 4 from `product/launch-report.md`.>
```
