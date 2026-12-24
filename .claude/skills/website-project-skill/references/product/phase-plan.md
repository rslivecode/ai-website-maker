# Phase plan: how to split the build (Project Manager)

Make the plan after docs 02, 01, 04, 03 and 07 exist, because it needs their counts. Write it as the phase table in `project-docs/STATUS.md` (`product/status.md`), then write one prompt file per phase.

## The shape is always the same
```
P01 Foundation  →  backend phases  →  one phase per panel  →  Launch
```
- **P01 Foundation** (`prompts/foundation.md`): repo, tooling, local CI, git hooks, DB connection, API skeleton, and the web app with an empty, routed shell for every panel.
- **Backend phases** (`prompts/backend.md`): the data model and the API, split by domain group. The first backend phase is always auth + users + roles.
- **Panel phases** (`prompts/panel.md`): one phase builds **one panel's frontend completely**: its layout, navigation, every screen, real API data, copy from doc 07, its component tests, and its E2E specs (written here, run in Launch). The whole website is never built in one phase.
- **Launch** (`prompts/launch.md`): the only phase that runs browser tests: every panel's E2E specs (written in the panel phases) and the cross-panel ones, then performance, security and accessibility checks, the production deploy, monitoring and the launch report.

## Size limits (one phase = one agent session)
| Phase type | Limit per phase | If the limit is exceeded |
|---|---|---|
| Backend | ≤ 6 ENT and ≤ 15 API | split by domain group (accounts · catalog · orders · payments · admin/reports). An ENT and the APIs that write to it stay in the same phase. |
| Panel | ≤ 10 SCR | split the panel into parts `(1/2)`, `(2/2)` by FLOW groups. Part 1 also builds the panel's layout and navigation. A screen is never split across two parts. |
| Any | about 40 files changed | split further |

## Project size (write it in STATUS.md)
| Size | Typical counts | Typical plan | Phases |
|---|---|---|---|
| S | ≤ 5 ENT, ≤ 15 API, ≤ 12 SCR, 1–2 panels | P01 · 1 backend · 1–2 panels · Launch | 4–5 |
| M | ≤ 12 ENT, ≤ 40 API, ≤ 30 SCR, 2–4 panels | P01 · 2–3 backend · 3–4 panels (some split) · Launch | 7–10 |
| L | more than M | P01 · 4+ backend · 4+ panels, split into parts · Launch | 11–16 |

Content-only sites with no backend (IDEA-02 = D and no login) skip the backend phases. P01 then sets up the web app only.

## Panel order
1. **Public website** (PNL with visitor screens, including login and register) first, because every other panel needs sign-in.
2. Then the **primary persona's** panel (PRD §2, the "Primary? = yes" row).
3. Then the other personas' panels.
4. The **admin panel** last, unless other panels can't be used without admin-created data that seeds can't provide. In that case it comes right after the public website. Record the reason as a decision.

Seeds from the backend phases give every panel realistic data, so a panel never waits for another panel.

## A flow that crosses panels
For example, a parent books in the parent panel and the tutor confirms in the tutor panel. Its E2E test goes in the phase of the **later** panel of the two. That phase is the first point where both halves exist.

## Numbering and file names
- Two-digit numbers in run order: `P01`, `P02` … Files: `P01-foundation.md`, `P02-backend-accounts.md`, `P04-panel-public.md`, `P06-panel-admin-1.md`, `P07-panel-admin-2.md`, `P08-launch.md`.
- The backlog `Phase` column in doc 05 uses these numbers.
- New work from a change request gets new numbers after the last phase (`P09-…`). Done phases are never renumbered. If the Launch phase is already done, the new phases commit without pushing, and the last one ends with `npm run ci:launch` (then `ci:failed` for fixes) before the push, because a push changes the live site.

## Coverage check (before writing the prompts)
- Every FR: backend phase (if it has an API) **and** panel phase (if it has an SCR).
- Every NFR: the phase that implements it, plus the Launch phase if it's verified there.
- Every SCR and every PNL: exactly one panel phase.
- Every ENT and API: exactly one backend phase.
- Every TC: unit, component and API TCs in the phase that builds the feature; E2E, accessibility and performance TCs are written in the panel phase and run in the Launch phase.
