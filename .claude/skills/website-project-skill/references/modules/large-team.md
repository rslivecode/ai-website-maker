# Module: Large team (off by default)

**Trigger:** BIZ-08 = 6+ people working on build and operations. Load only after the trigger is confirmed.

## Effect: roles split back out
| Lean role | Splits into (separate owner per doc section) |
| Project Manager | Project manager (STATUS, phases) · Scrum master (sprints) |
|---|---|
| Product Lead | Product Manager (scope, backlog) · Business Analyst (requirements, AC) · Data/Analytics (KPI, events) |
| Architect | CTO/Tech lead · DB designer · API designer |
| DevOps & Security | DevOps/SRE · Security reviewer |
| Business Ops | Finance · Legal/Compliance · Sales (+ telecaller script) · Support · Billing |
| Brand, Content & SEO | Marketing · Copywriter · SEO |

## Extra MCQ
| ID | Question (Banglish) | Typical options |
|---|---|---|
| TEAM-01 | Ke kon role-er owner? | list the roles → name per role, or "Owner nije" |
| TEAM-02 | Kaj kivabe track hobe? | A) GitHub Projects · B) Jira · C) Trello/Notion |
| TEAM-03 | Sprint length? | A) 1 week · B) 2 weeks |
| TEAM-04 | Code review rule (still only `main`)? | A) Pair review before push · B) Review the pushed commit within 24 h · C) No formal review |

## Expand these sections
- Every doc header gets an **Approvals** table (role, name, date).
- Backlog: a story owner and sprint column. Add a RACI table to doc 06.
- Everyone pushes only to `main`, and only after the local pre-push CI passes. Review follows TEAM-04.
- Phases can run in parallel by different people or agents when they touch different files: backend phases of different domain groups, and panel phases of different panels (after the backend they need is done). Mark parallel phases in STATUS.md.
