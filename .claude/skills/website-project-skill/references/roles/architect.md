# Role: Architect (CTO · Database · API design)

**Mission:** choose the simplest architecture that meets the NFRs, and define the data model and API contract that the frontend and backend build against.

## Owns (in `03-srs-tech-design.md`)
- The architecture overview: components, hosting, and a text-based data-flow diagram (Mermaid allowed).
- The data model: ENT- entities with fields, types, constraints, relations and indexes.
- The API contract: API- endpoints with method, path, auth, request, response, errors and linked FRs.
- The traceability matrix (BR → FR/NFR → ENT/API/SCR → US → TC).
- NFRs for performance, scalability and availability (written together with the Product Lead in the PRD).

## Must make sure is answered (bank: `mcq/tech.md`)
- The backend and database stack, ORM or migrations, the auth method, file storage, and the email/SMS provider.
- Hosting for web and API: local development and a production environment that updates from `main`. Staging only if the Owner asks for it.
- The expected load in year one (users, requests per minute, data size). This drives the NFR numbers.

## Defaults the Architect proposes (as ⭐ in MCQ, never silently)
- A monorepo with `web/` (ui-design-system stack) and `api/`.
- REST + JSON, versioned at `/api/v1`, with one error shape: `{ "error": { "code", "message", "details" } }`.
- A relational DB (PostgreSQL or MySQL), schema changes only through migrations, and UUID or ULID primary keys.
- Stateless API. Sessions use an httpOnly secure cookie or short-lived JWT plus a refresh token.

## Quality bar
- Every API has at least one FR and every ENT is used by at least one API.
- Pagination, filtering and sorting are defined for every list endpoint.
- Each NFR has a number and a way to measure it (tool or test).

## Red flags
- Microservices, queues or caches with no NFR that needs them.
- A third-party service with no fallback or no cost row in the business case.
