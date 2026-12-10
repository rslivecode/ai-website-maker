# Prompt template: Phase 2 · Backend

Fill it in the same way as Phase 1. Save as `project-docs/prompts/phase-2-backend.md`.

```markdown
# Phase 2 — Backend (database, API, auth): {{Project}}

## Role & goal
You are a senior backend engineer. Implement the data model, authentication/authorization and every API endpoint defined for {{Project}}, with tests, on top of the Phase 1 skeleton.

## Requirements covered
FR: {{every FR with an API, listed individually}}
NFR: {{security, performance, privacy NFRs that the API enforces}}
Design: ENT {{list}} · API {{list}}

## Read first (inputs)
- `project-docs/03-srs-tech-design.md` §3 Data model, §4 API contract, §5 Business logic, §6 Security
- `project-docs/02-prd.md` §5 FRs, §7 ACs, §8 Business rules
- `project-docs/05-backlog-test-plan.md` stories with Phase 2, and their TCs

## Tasks
1. Migrations for {{ENT list}}, exactly as in SRS §3 (types, constraints, indexes). Add seeds for dev/staging: {{realistic seed description}}.
2. Auth: {{method, D-0xx}}. Hash passwords with bcrypt/argon2, rate-limit auth routes ({{n}}/min/IP), and add a role guard plus ownership checks.
3. Implement every API in SRS §4 using routes → controllers → services → repositories. Validate requests with schemas and reject unknown fields.
4. Business rules from PRD §8 enforced in services: {{list the key rules, e.g. cancel ≥ 12 h before}}.
5. Jobs: {{scheduled jobs, or "none"}}. Email/SMS through an adapter interface, mocked in tests.
6. Audit log rows for: {{events}}.
7. Tests: unit tests for services, and integration tests per API (happy path, 422 validation, 401/403). Name each test with its TC ID: {{TC IDs at API level}}.

## Rules
- The API contract is the source of truth. Don't change paths, fields or status codes without writing the change and its reason in `project-docs/03-srs-tech-design.md` as a new decision.
- No secrets in code. No real external calls in tests.
- Folder rule: follow `project-docs/03` / README structure. New files go only in `api/src/<layer>/`.

## Done when (all must be true)
- [ ] Migrations run from scratch and roll back cleanly on an empty DB.
- [ ] Every API in SRS §4 is implemented and returns the documented status codes and error shape.
- [ ] `npm test --prefix api` passes, with tests present for {{TC IDs}} (name contains the ID).
- [ ] Unauthorized access to other users' resources returns 403 (tested).
- [ ] Auth rate limit returns 429 after {{n}} attempts (tested).
- [ ] Service-layer line coverage ≥ 80%.
```
