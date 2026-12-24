# Prompt template: panel phase (one panel's frontend, complete)

Make one file per panel, or per part of a large panel (`product/phase-plan.md`), e.g. `P04-panel-public.md`, `P06-panel-admin-1.md`. Wrap it in the frame from `common.md`. A panel phase finishes every screen it lists: layout, real data, copy, states and tests. It never touches another panel's screens.

````markdown
# {{PNN}} · Panel: {{panel name}}{{ (part 1/2)}} — {{Project}}
Copy everything inside the box below and paste it to your AI agent in a NEW session.

```text
{{opening from common.md}}

GOAL
Build the complete frontend of {{PNL-0x panel name}}{{, part 1/2: layout + flows …}}: every screen below working with real API data, final copy, all states, both themes, mobile to desktop, with tests.

COVERS
PNL: {{PNL ID}} · SCR: {{every SCR of this phase}} · FLOW: {{flows completed in this phase}}
FR: {{user-facing FRs of these screens}} · NFR: {{a11y, responsive, SEO (public only), web performance, localisation}}
TC: {{component and E2E TC IDs}}

READ FIRST
- project-docs/04-ux-ui-spec.md §2 row {{PNL ID}}, §3 flows {{FLOW IDs}}, §4 rows {{SCR IDs}}, §5 notes for them, §6 design rules
- project-docs/07-content-seo.md §3 copy for {{SCR IDs}}, §4 microcopy{{, §2 SEO rows}}{{, §6 FAQ}}{{, §7 legal}}
- project-docs/03-srs-tech-design.md §4 rows {{API IDs these screens call}}
- project-docs/02-prd.md §7 ACs {{AC IDs}}
- .claude/skills/ui-design-system/SKILL.md, then references/catalog.md, components-api.md, templates.md (design-system.md only for a custom component)

SCREENS TO BUILD (route · library source · API · states)
{{one line per SCR, e.g.:
SCR-005 My bookings · /app/bookings · ui/data.jsx DataTable + blocks/dashboard.jsx FilterToolbar · API-007, API-009 · loading, empty, error}}

TASKS
1. Panel layout in the shell from P01: {{starting template, e.g. AdminShell from templates/UserAdmin.jsx}}, with navigation for exactly these screens{{ and the screens of part 2 shown as disabled}}. Turn AdminShell (templates/shared.jsx) into a routed layout as in ui-design-system references/templates.md "Turning a template into a real project" step 3: sidebar items navigate to their routes, <Outlet /> renders the screen, Sign out logs out. Copy only the ui/* and blocks/* files you import. Remove TemplateBar and the Acme brand. If a copied block imports records from data/sample.js, change it to take props or API data; never copy data/sample.js.
2. web/src/api/: client functions for {{API IDs}} (base URL from VITE_API_URL, error shape mapped to field errors and toasts using the err.<CODE> texts from doc 07 §4).
3. Build every screen above from its library source. Use the exact copy from doc 07. Custom parts only where the spec says "custom", built from ui/* per design-system.md.
4. Every data screen: skeleton loading, empty state, error with retry, success toast. Every form: client validation matching the API schema, server field errors inline, disabled + spinner while submitting.
{{5. Public panel only: title, meta description, canonical and OG tags per route from doc 07 §2; sitemap.xml and robots.txt in web/public/. Pre-render every indexable public route at build time (scripts/prerender.mjs runs after vite build: an SSR entry rendered with react-dom/server inside StaticRouter, written to web/dist/<route>/index.html with that route's head tags), so search and social crawlers get the meta and OG tags without running JavaScript. The script sets data-prerendered="<route>" on the #root div of each file it writes, and also writes the untouched index.html as web/dist/spa.html for the SPA fallback. web/src/main.jsx hydrates only the page that was pre-rendered for this URL, otherwise it renders fresh (a hydration mismatch is a console error, and it fails every E2E test):
   const root = document.getElementById('root'); const app = <App />;
   if (root.dataset.prerendered === location.pathname) hydrateRoot(root, app); else { root.textContent = ''; createRoot(root).render(app) }
   Library components render on the server (portals and the theme wait for the browser), so pre-rendering needs no stubs.}}
6. Tests named with their TC ID: component tests for {{key components/hooks}}; Playwright E2E for {{FLOW IDs}} that follow "Rules for every E2E test" in local-ci.md (own unique data with cleanup, saved seed sessions, setup through the api fixture, site-wide settings only in e2e/global-settings.spec.js); e2e/responsive-{{panel slug}}.spec.js with every route of this panel at 375 px and its axe check, tagged @mobile together with each FLOW happy path (@mobile tests run on the phone viewport only, all others on desktop only). Tag this panel's main flow @smoke as well and remove @smoke from its P01 shell test: exactly one @smoke test per panel{{; part 2 keeps the one from part 1}}. If you change something an earlier panel uses, run that panel's specs too. While working, run only the specs you touch (npm run e2e -- <spec>). Add this panel's key routes to lighthouserc.cjs.{{ The panel that builds /login: fill ROLES in e2e/global-setup.js with one entry per seed role, so later specs can use the saved sessions.}}

RULES
- Library first, tokens only, lucide icons only. Light and dark mode both work.
- Don't change the API. If a screen needs data no endpoint gives, write it under "Waiting for the Owner" as a change request and build everything else.
- Edit only: web/src/pages/{{panel folder}}/, this panel's layout and this panel's route entries in the router in web/src/app/, web/src/features/, web/src/api/, web/tests/, e2e/, lighthouserc.cjs{{, web/public/, scripts/prerender.mjs, the SSR entry, web/src/main.jsx (hydrateRoot), web/vite.config.js and the build script in web/package.json (public panel)}}. You may add ui/* and blocks/* files copied from the library and adapt them to take props. Never edit another panel's pages or layout.

DONE WHEN (every box needs evidence)
[ ] Every SCR above is reachable at its route with real API data; web/src has no data/sample.js and nothing imports it (git grep "data/sample" -- web/src finds nothing).
[ ] Every FLOW above can be completed with the keyboard only, within its step target.
[ ] No horizontal scroll at 375, 768 and 1280 px; dark mode has no white boxes or unreadable text; 0 console errors.
[ ] axe: 0 serious or critical violations on every route of this panel.
[ ] {{Public panel: Lighthouse mobile (npm run ci:quick and npm run e2e -- <one spec of this phase>, then npx @lhci/cli autorun) on {{key routes}} — Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 90, SEO ≥ 90. Logged-in panels: Performance ≥ 85, Accessibility ≥ 95.}}
[ ] {{Public panel: the built HTML of every indexable route (web/dist/<route>/index.html) already contains its title, meta description and og:title.}}
[ ] Tests exist and pass for {{TC IDs}}; every E2E spec of this phase passes npm run e2e -- <spec> --repeat-each=3 (no flaky test) and contains no waitForTimeout.
[ ] npm run ci passes.

{{closing from common.md}}
```
````
