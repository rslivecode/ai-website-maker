# Module: Large team (off by default)

**Trigger:** BIZ-08 = 6+ people working on build and operations. Load only after the trigger is confirmed.

## Effect: roles split back out
| Lean role | Splits into (separate owner per doc section) |
|---|---|
| Product Lead | Product Manager (scope, backlog) · Business Analyst (requirements, AC) · Data/Analytics (KPI, events) |
| Architect | CTO/Tech lead · DB designer · API designer |
| DevOps & Security | DevOps/SRE · Security reviewer |
| Business Ops | Finance · Legal/Compliance · Marketing · Sales (+ telecaller script) · Support · Billing |

## Extra MCQ
| ID | Question (Banglish) | Typical options |
|---|---|---|
| TEAM-01 | Ke kon role-er owner? | list the roles → name per role, or "Owner nije" |
| TEAM-02 | Kaj kivabe track hobe? | A) GitHub Projects · B) Jira · C) Trello/Notion |
| TEAM-03 | Sprint length? | A) 1 week · B) 2 weeks |
| TEAM-04 | Code review rule? | A) 1 approval required · B) 2 approvals for `api/` + security files |

## Expand these sections
- Every doc header gets an **Approvals** table (role, name, date).
- Backlog: a story owner and sprint column. Add a RACI table to doc 06.
- CI: CODEOWNERS file and a branch protection rule requiring reviews (TEAM-04).
- Execution prompts: split Phase 2 and Phase 3 into parallel sub-prompts per epic, with no file overlap between them.
