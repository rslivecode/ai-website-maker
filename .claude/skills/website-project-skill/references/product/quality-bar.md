# Quality bar (default targets)

Use these numbers when writing NFRs in doc 02 and the "Done when" lists of the prompts. Change a number only with a `D-` decision that gives the reason. A phase is done only when each of its boxes has evidence: the command that was run and its result.

| Area | Target | Checked by |
|---|---|---|
| Tests | All pass. Every Must FR has an automated test named with its TC ID. Service-layer line coverage ≥ 80%. | `npm run ci:quick` (unit + API, with coverage); `npm run ci:launch` (E2E) |
| Static checks | Lint and build: 0 errors. 0 console errors on every route. | `npm run ci:quick`; `npm run ci:launch`: the `page` fixture in `e2e/support/test.js` fails any test that logs a console error |
| Bundle size | Initial JS ≤ 200 KB gzip; every lazy chunk ≤ 250 KB gzip. Logged-in panels and heavy libraries are lazy-loaded. | `scripts/bundle-budget.mjs` (in `ci:quick`) |
| Test suite health | 0 flaky tests (`retries: 0`); no `waitForTimeout`; E2E runs in parallel, only in `npm run ci:launch`, in about 15 minutes or less. | Playwright report |
| Dependencies | No high or critical advisories. | `npm audit --audit-level=high` for the root tools, `web/` and `api/` (or `composer audit`) |
| Security | OWASP Top 10 reviewed; secrets only in env; HTTPS + HSTS; security headers; rate limit on auth and public write endpoints; ownership checks (403 tested). | integration tests, `curl -I` |
| Accessibility | WCAG 2.2 AA. axe: 0 serious or critical violations on every route. Every primary flow can be finished with the keyboard only. | `checkRoute()` (axe in light and dark mode), one keyboard-only E2E test per FLOW |
| Web performance (public pages) | Lighthouse mobile: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 90, SEO ≥ 90. LCP < 2.5 s, CLS < 0.1, TBT < 200 ms. | Lighthouse CI |
| Web performance (logged-in panels) | Lighthouse mobile: Performance ≥ 85, Accessibility ≥ 95. | Lighthouse CI |
| API performance | p95 < 500 ms for reads and < 800 ms for writes at the year-1 load (TECH-08: A = 10, B = 25, C = 50 concurrent connections without think time), on the local production build with seed data. | `e2e/load.mjs` (autocannon) |
| Responsive and themes | No horizontal scroll at 375, 768 and 1280 px. Light and dark mode both readable. | `checkRoute()` in `e2e/responsive-<panel>.spec.js` |
| Content | No lorem, sample data, "Acme" or TBD in the shipped app. All copy comes from doc 07. | `git grep -n -i -e data/sample -e lorem -e acme -e TBD -- web/src` finds nothing |
| Operations (launch) | Uptime check, error tracking, daily DB backup with one tested restore, rehearsed rollback. | launch report |
