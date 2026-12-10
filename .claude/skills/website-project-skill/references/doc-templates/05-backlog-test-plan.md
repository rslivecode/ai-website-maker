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
| US-001 | EP-01 | As a parent, I want to register with email so that I can book tutors | FR-001 | AC-001 | 3 | 2, 3 |
<Phase = execution prompt phase(s): 1 Foundation, 2 Backend, 3 Frontend, 4 Test/Deploy. Use Fibonacci points; split stories over 8.>

### A3. Release slice
<Which stories form the MVP release, and total points.>

## Part B — Test plan

### B1. Strategy
| Level | Tool | Scope | Runs in |
<From roles/qa.md, adjusted to the chosen stack (D- IDs).>

### B2. Test cases
| ID | Verifies | Level | Preconditions | Steps → Expected | Automated |
| TC-001 | AC-001, US-001 | E2E | no account for test email | register with valid data → 201, redirect to /app, verification email captured ≤ 60 s | Y |
| TC-0xx | NFR-001 | Perf | staging seeded | k6 50 VUs 2 min on GET /tutors → p95 < 500 ms | Y |

### B3. Entry / exit criteria
- Entry: feature merged to `main`, deployed to staging, seed data loaded.
- Exit: 100% Must TCs pass on staging; 0 open Critical/High; launch report complete.

### B4. Defect severity
| Severity | Definition | Fix before launch? |
| Critical | data loss, security hole, core flow blocked | Yes |
| High | core flow wrong, no workaround | Yes |
| Medium | workaround exists | Decide (Owner) |
| Low | cosmetic | No |
```

Checklist: every FR is in at least one US; every US, AC and NFR has at least one TC; all Must TCs are automated.
