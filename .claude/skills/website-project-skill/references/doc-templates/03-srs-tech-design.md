# Template: 03 · SRS & Technical Design

Lead: Architect · With: Backend, DevOps & Security · Uses: `product/folder-structure.md`.

```markdown
# <Project> — SRS & Technical Design
<header line>

## 1. Architecture overview
<Short paragraph, plus a Mermaid diagram: browser → web (static host) → API → DB / storage / email.>
| Component | Technology | Hosting | Decision |
| Web | React 19 + Vite + Tailwind v4 (ui-design-system) | <host> | D-0xx |

## 2. Environments
| Env | Web URL | API URL | DB | How it runs |
| local dev | localhost:5173 | localhost:4000 | docker/local `app_dev` | `npm run dev` |
| API tests | — | — | `app_test`, reset by the test runner | `npm run ci:quick` / `npm run ci` |
| E2E (local CI) | 127.0.0.1:4173 (preview build in `npm run ci`, Vite dev in `npm run e2e`) | 127.0.0.1:4100 (`scripts/serve-api.mjs`) | `app_e2e`, migrate:fresh + seed on every E2E run | `npm run e2e`, `npm run ci` (the pre-push hook checks it passed) |
| production | … | … | separate managed DB | auto-deploy on push to `main`, or `npm run deploy` (see doc 06) |
<No staging by default. Add one only if the Owner asked (D-0xx).>

## 3. Data model
| ID | Entity | Key fields (type, constraint) | Relations | FR |
| ENT-001 | User | id uuid PK; email text unique; password_hash text; role enum(parent,tutor,admin); created_at | 1–1 TutorProfile | FR-001, FR-002 |
<Then list indexes and data retention per entity.>

## 4. API contract
Base `/api/v1`, JSON. Error shape `{ "error": { "code", "message", "details" } }`. Auth: <method, D->.
| ID | Method & path | Auth | Purpose | Request → Response | Errors | FR | ENT |
| API-001 | POST /auth/register | public | create account | {email,password,name,role} → 201 {user} | 409 EMAIL_TAKEN, 422 | FR-001 | ENT-001 |
<List endpoints: pagination `?page&limit` (max 50), filter and sort params.>

## 5. Business logic & jobs
<Rules enforced server-side (cites PRD §8). Scheduled jobs: name, schedule, FR.>

## 6. Security design
| Threat / area | Control | NFR |
<authn, authz (role + ownership), input validation, rate limit, secrets, CORS, CSRF, headers, audit log, backups.>

## 7. Integrations
| Service | Purpose | Failure behaviour | Cost link (Business case §4.2) |

## 8. Traceability matrix
| BR | FR / NFR | Design (SCR / API / ENT) | US | TC |
| BR-001 | FR-001 | SCR-002, API-001, ENT-001 | US-001 | TC-001, TC-002 |
<One row per FR/NFR. Fill it after doc 05 exists, or fill the US/TC columns at the end.>
```

Checklist: every API has FR and ENT; every ENT is used by an API; every NFR has a control or verification; the matrix has no empty cells for Must items.
