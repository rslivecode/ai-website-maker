# Template: 05 · Backlog & Test Plan

Lead: QA · With: Frontend, Backend · Every story and test traces to PRD IDs.

```markdown
# <Project> — Backlog & Test Plan
<header line>

## Part A — Backlog

### A1. Epics
| ID | Epic | Goal | BR |
| EP-01 | Accounts & roles | Users can securely join and sign in | BR-001 |

### A2. User stories
| ID | Epic | Story | Requirements | AC | Est. (pts) | Phase |
| US-001 | EP-01 | As a parent, I want to register with email so that I can book tutors | FR-001 | AC-001 | 3 | P02, P04 |
<Phase = the build phase(s) from the phase plan in `STATUS.md` (P01 Foundation, P02… backend, then one per panel, last Launch). Use Fibonacci points; split stories over 8.>

### A3. Release slice
<Which stories form the MVP release, and total points.>

## Part B — Test plan

### B1. Strategy
| Level | Tool | Scope | Runs in (`ci:quick`: every phase; `ci:launch`: Launch phase) |
<From roles/qa.md, adjusted to the chosen stack (D- IDs).>

### B2. Test cases
| ID | Verifies | Level | Preconditions | Steps → Expected | Automated |
| TC-001 | AC-001, US-001 | E2E | no account for test email | register with valid data → 201, redirect to /app, verification email captured ≤ 60 s | Y |
| TC-0xx | NFR-001 | Perf | local production build, seeded | `e2e/load.mjs`: 10 connections (TECH-08 = A), 20 s on GET /tutors → p95 < 500 ms, 0 failed requests | Y |

### B3. Entry / exit criteria
- Entry: the phase's code is committed, seed data loaded, `npm run ci:quick` runs.
- Exit (per phase): every unit, component and API TC of the phase passes in `npm run ci:quick`, and its E2E specs are written. Exit (launch): 100% Must TCs of every panel pass in `npm run ci:launch`; 0 open Critical/High; launch report complete.

### B4. Defect severity
| Severity | Definition | Fix before launch? |
| Critical | data loss, security hole, core flow blocked | Yes |
| High | core flow wrong, no workaround | Yes |
| Medium | workaround exists | Decide (Owner) |
| Low | cosmetic | No |
```

Checklist: every FR is in at least one US; every US, AC and NFR has at least one TC; all Must TCs are automated.
