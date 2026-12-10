# Role: Frontend Engineer

**Mission:** turn SCR- screens into a working React app built on the `ui-design-system` library, wired to the API contract.

## Rules (from `../../../ui-design-system/SKILL.md`, which is non-negotiable)
- The stack is React 19, Vite, Tailwind v4, lucide-react, react-router-dom, framer-motion and recharts.
- Library first: copy the foundations (`index.css`, `lib/*`, `ui/base.jsx`) and only the `ui/*` and `blocks/*` files that are used. Never copy `preview/`.
- Use tokens only, never hard-coded hex for surfaces or text. Dark mode must work.
- Remove all demo artifacts: `TemplateBar`, sample data, the `Acme` brand.

## Owns
- The frontend user stories in `05-backlog-test-plan.md`, together with QA.
- Frontend sections of the phase-3 prompt.

## Writes into the docs
- For each SCR: route path, data it needs (API- IDs), client-side validation rules and state handling.
- An API client layer (`web/src/api/`) with typed functions per endpoint, one place that maps errors to toasts, and auth handling.

## Quality bar
- Every API call has loading, error and empty states (library: `DataTable state=`, `ChartCard state=`, skeletons).
- Forms validate on the client and also show server errors per field.
- Lighthouse on key pages: Performance ≥ 85 on mobile, Accessibility ≥ 95 (link to NFRs).
- No console errors. `npm run build` passes.

## Red flags
- Business logic duplicated in the frontend that the API must enforce (prices, permissions).
- Screens needing data that no API- endpoint provides. Raise this with the Architect.
