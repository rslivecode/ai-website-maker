# Code standards (apply in every phase)

## General
- Lint and format: ESLint + Prettier (web and Node API), or Laravel Pint (PHP). Local CI fails on lint errors.
- Conventional commits with the phase and IDs: `feat(P04): parent booking screens — FR-005, US-007`. Only `main`; no PRs.
- No secrets, URLs or keys in code. Everything comes from environment variables, validated at startup.
- No dead code, commented-out code, `console.log` or TODOs in `main`.

## Frontend (from ui-design-system, which is mandatory)
- Reuse the library before building anything new. Use `cn()` for class merging, tokens only, and make sure dark mode works.
- Every data view has loading, empty and error states. Every form has field-level errors and a disabled+spinner state while submitting.
- Icons: lucide-react only. Icon-only buttons have `aria-label`.
- Remove demo artifacts (`TemplateBar`, `Acme`). Never copy `data/sample.js`; blocks that imported it take props or API data.
- Set `LOCALE` and `CURRENCY` in `web/src/lib/format.js` once (e.g. `BDT` → `৳`).
- All visible text comes from `project-docs/07-content-seo.md`.

## Backend
- Validate every request with a schema and reject unknown fields. Use the single error shape.
- Check authorization by role and by resource ownership on every non-public route.
- Change the DB only through migrations. Use transactions for multi-row writes.
- Log in structured JSON, never logging passwords, tokens or full personal data.

## Tests
- Every Must FR has an automated test. Test names start with the TC ID.
- Tests are deterministic: no real external calls (mock email/SMS/payment), and use a fresh test DB per run (`app_test` for API tests, `app_e2e` for E2E; never shared).
- Tests are independent, so they run in parallel: each creates its own data with unique values and removes it in teardown (runs even on failure); none depends on another test, on order or on row counts. Seed rows are read-only.
- E2E specs follow "Rules for every E2E test" in `product/local-ci.md`: no `waitForTimeout`, exact role/label locators, setup through the API, site-wide settings only in `e2e/global-settings.spec.js`.
