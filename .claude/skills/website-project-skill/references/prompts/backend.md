# Prompt template: backend phase (one per domain group)

Make one file per backend phase from the phase plan (`product/phase-plan.md`), e.g. `P02-backend-accounts.md`, `P03-backend-bookings.md`. Wrap it in the frame from `common.md`. The first backend phase always contains auth, users and roles.

Adapt task 3 to the stack: Laravel uses FormRequest + controllers + services; Supabase (TECH-01 = C) has no API layer, so the phase writes migrations, RLS policies per role and ownership, and RPC/edge functions for the API- rows, tested through `supabase-js` against `supabase start`.

````markdown
# {{PNN}} · Backend: {{group name}} — {{Project}}
Copy everything inside the box below and paste it to your AI agent in a NEW session.

```text
{{opening from common.md}}

GOAL
Build the {{group name}} part of the API: tables, business rules, endpoints and tests. No screens in this phase.

COVERS
ENT: {{ENT IDs of this group}} · API: {{API IDs of this group}}
FR: {{every FR these APIs implement}} · NFR: {{security/performance/privacy NFRs enforced here}}
TC: {{API-level and unit TC IDs}}

READ FIRST
- project-docs/03-srs-tech-design.md §3 rows {{ENT IDs}}, §4 rows {{API IDs}}, §5 Business logic, §6 Security
- project-docs/02-prd.md §5 rows {{FR IDs}}, §7 their ACs, §8 Business rules
- project-docs/05-backlog-test-plan.md stories with Phase {{PNN}} and their TCs

TASKS
1. Migrations for {{ENT IDs}} exactly as in SRS §3 (types, constraints, indexes). Add realistic seeds for local dev and tests: {{seed description, e.g. 20 tutors in 5 Dhaka areas, 3 parents, 15 bookings in every status}}.
{{2. Only in the first backend phase: auth {{method, D-0xx}}; bcrypt/argon2 password hashing; rate limit on auth routes ({{n}}/min/IP); role guard and ownership check middleware; seed one user per role (<role>@example.test, password from SEED_PASSWORD in .env) and name them in .env.example comments without a real password.}}
3. Endpoints {{API IDs}} using routes → controllers → services → repositories. Validate every request with a schema and reject unknown fields. Use the standard error shape and the error codes from SRS §4.
4. Business rules in services: {{rules with their PRD §8 numbers, e.g. "cancel only ≥ 12 h before start"}}.
5. Side effects: {{emails/SMS/jobs/audit rows, or "none"}}. Email and SMS go through an adapter that is mocked in tests.
6. Tests named with their TC ID: unit tests for services; integration tests per endpoint (happy path, 422 validation, 401 and 403). Each test creates its own rows with unique values (never a fixed value another test or the seed uses) and never depends on row counts or order, so the suite runs in parallel ({{Laravel: php artisan test --parallel; Node: Vitest file parallelism}}).

RULES
- The API contract in SRS §4 is the source of truth. If a change is unavoidable, add a D- row with the reason to 02-prd.md Appendix A and update SRS §4 in the same commit.
- No real external calls in tests. Never seed production.
- If you change an endpoint or seed row that a built panel already uses, update that panel's client code and E2E specs too. Don't run browser tests in this phase.

DONE WHEN (every box needs evidence)
[ ] Migrations run from scratch on an empty DB and roll back cleanly.
[ ] Every endpoint in {{API IDs}} returns the documented status codes and error shape.
[ ] Tests exist and pass for {{TC IDs}} (the test name contains the ID).
[ ] Another user's resource returns 403 (tested){{; auth rate limit returns 429 after n attempts (tested)}}.
[ ] Service-layer line coverage ≥ 80% for this group.
[ ] npm run ci:quick passes.

{{closing from common.md}}
```
````
