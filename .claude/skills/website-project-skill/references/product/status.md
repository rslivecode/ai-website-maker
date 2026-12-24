# STATUS template → `project-docs/STATUS.md`

The Project Manager creates it at the phase-plan step and keeps it current. It is the first file every build session reads and the last one it updates. Keep it short: it says where the project is, not what was built (git history has that).

```markdown
# <Project> — Status
Last updated: YYYY-MM-DD · Size: <S / M / L> (<n> ENT, <n> API, <n> SCR in <n> panels)
**Next:** P03 → `project-docs/prompts/P03-backend-bookings.md`

## Planning
| Step | Status |
|---|---|
| MCQ + clarity gate | ✅ <n> decisions (02-prd.md Appendix A) |
| Docs 01–07 | ✅ |
| Phase plan + prompts | ✅ |
| Trace check | ✅ `self-check.md` |

## Build phases (run in this order, one per agent session)
| Phase | Prompt file | Builds | Status | Finished |
|---|---|---|---|---|
| P01 | `prompts/P01-foundation.md` | repo, tooling, local CI, app shells | ✅ done | 2026-12-20 · `abc1234` |
| P02 | `prompts/P02-backend-accounts.md` | auth, users, roles · ENT-001, ENT-002 | ◐ in progress | |
| P03 | `prompts/P03-backend-bookings.md` | bookings, reviews · ENT-003, ENT-004, ENT-005 | ☐ todo | |
| P04 | `prompts/P04-panel-public.md` | PNL-01 Public website · 7 screens | ☐ todo | |
| P05 | `prompts/P05-panel-parent.md` | PNL-02 Parent panel · 6 screens | ☐ todo | |
| P06 | `prompts/P06-panel-admin.md` | PNL-03 Admin panel · 5 screens | ☐ todo | |
| P07 | `prompts/P07-launch.md` | full checks, production deploy, launch report | ☐ todo | |

## Stopped mid-phase
<Empty when no phase is in progress. Otherwise: phase, tasks done, the next task, and any failing check with its command. The next session continues from here.>

## Waiting for the Owner
<Things only the Owner can do: create an account, put a value in `.env`, approve the first production deploy, buy a domain. "None" when empty.>

## Changes
| CR | Summary | Docs updated | Phases added | Status |
|---|---|---|---|---|
```

Rules
- Status values: `☐ todo`, `◐ in progress`, `✅ done`. A phase is done only when every "Done when" box of its prompt is true and `npm run ci` (or `npm run ci:failed` after it; `ci:launch` for the Launch phase) passed.
- **Next** always points at the first phase that is not done.
- Never change the row of a done phase. Rework goes into a new phase row added by a change request.
