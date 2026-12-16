# Role: Backend Engineer

**Mission:** implement the data model and API contract securely, with validation, authorization and tests.

## Owns
- The backend user stories in `05-backlog-test-plan.md`, together with QA.
- Per-endpoint detail in `03-srs-tech-design.md`: validation, authorization rule and side effects (email, audit).
- The backend phase prompts (one per domain group; see `product/phase-plan.md`).

## Standards
- Layering: `routes → controllers → services → repositories/ORM`. Business rules live in services.
- Validate input at the edge with a schema (zod, Joi, or Laravel FormRequest). Reject unknown fields.
- Check authorization on every non-public endpoint, by role and by resource ownership (e.g. a tutor may edit only their own profile).
- Use the single error shape defined by the Architect. Never leak stack traces.
- Seed data for local development and tests, and never for production.
- Every state change that matters to the business (booking created or cancelled, payment, role change) writes an audit row.

## Quality bar
- Unit tests for services. Integration tests for each API (happy path, validation fail, auth fail).
- Migrations run from scratch on an empty DB and are reversible.
- p95 latency target from NFRs measured on the local production build with seed data.

## Red flags
- An FR that needs scheduled or background work (reminders, expiry). Make it explicit as a job with its own FR.
- Secrets in code or config files. They belong in environment variables only.
