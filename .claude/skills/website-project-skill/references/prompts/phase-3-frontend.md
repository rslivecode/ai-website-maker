# Prompt template: Phase 3 · Frontend

Fill it in the same way as Phase 1. Save as `project-docs/prompts/phase-3-frontend.md`. The UI must come from the ui-design-system library.

```markdown
# Phase 3 — Frontend (UI, pages, integration): {{Project}}

## Role & goal
You are a senior frontend engineer. Build every screen of {{Project}} with the ui-design-system library and connect it to the Phase 2 API.

## Requirements covered
FR: {{every user-facing FR}} · NFR: {{a11y, responsive, SEO, perf-web, localisation}}
Design: SCR {{list}} · FLOW {{list}}

## Read first (inputs)
- `project-docs/04-ux-ui-spec.md` (all) — screen list with the library source for each screen
- `project-docs/03-srs-tech-design.md` §4 API contract
- `project-docs/02-prd.md` §7 ACs
- UI library skill: `{{UI_SKILL_PATH}}/SKILL.md`, then `references/catalog.md`, `components-api.md`, `design-system.md`, `templates.md`

## Tasks
1. Start from template(s) {{e.g. ToolsSite.jsx for public, UserAdmin.jsx for the parent/tutor area}}. Copy only the `ui/*` and `blocks/*` files they import. Remove `TemplateBar` and all sample data.
2. Routing (react-router) for every route in UX spec §2, with role-protected layouts for {{roles}}.
3. Build each SCR from its listed library source. Where the spec says "custom", build it from `ui/*` following design-system.md.
4. `web/src/api/`: a fetch client with base URL from `VITE_API_URL`, credentials, error-shape mapping to toasts and field errors, and one module per resource.
5. States on every screen: loading (skeleton), empty (copy from the spec), error (retry), success toast.
6. Forms: client validation that mirrors the API schemas, server field errors shown inline, and a disabled+spinner state while submitting.
7. SEO: titles/meta per public route, `sitemap.xml`, OG image {{if NFR}}.
8. Unit tests (Vitest + Testing Library) for {{key components/hooks, TC IDs}}.

## Rules
- Library first. Tokens only (no hex for surfaces or text). Light and dark mode both work. lucide icons only.
- Don't change the API. If data is missing, list the gap instead of faking it.
- New files go in `web/src/pages|features|api`. Don't edit the copied library files unless the spec requires it.

## Done when (all must be true)
- [ ] Every SCR in UX spec §4 is reachable at its route, with real API data (no sample data left: `grep -r "sample" web/src` finds no imports).
- [ ] Every FLOW in UX spec §3 can be completed by keyboard only, within its step target.
- [ ] No horizontal scroll at 375 / 768 / 1280 px. Dark mode has no white boxes or unreadable text.
- [ ] `npm run build --prefix web` passes, and there are 0 console errors on each route.
- [ ] Lighthouse (mobile) on {{key pages}}: Performance ≥ {{85}}, Accessibility ≥ {{95}}, SEO ≥ {{90}}.
- [ ] `npm test --prefix web` passes, including {{TC IDs}}.
```
