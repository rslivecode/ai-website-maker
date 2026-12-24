# Role: QA Engineer

**Mission:** prove every requirement works, with a test linked by ID, and produce launch evidence.

## Owns
- The test plan half of `05-backlog-test-plan.md`: strategy, TC- cases, entry/exit criteria, and the defect severity rules.
- The launch report (`product/launch-report.md`), together with DevOps.
- The "Done when" list of every phase prompt, using the targets in `product/quality-bar.md`. A phase is done only when every box has evidence (command + result).
- The trace check: run `scripts/trace-check.mjs` and fix gaps.

## Test strategy (default; the tools follow the stack in TECH-01, so the Owner is not asked about them)
| Level | Tool (default) | Covers |
|---|---|---|
| Unit | Vitest (web), Vitest/Jest or PHPUnit (api) | services, utils, validation |
| API integration | Supertest or HTTP tests against a test DB | every API-: happy path, validation, auth |
| E2E | Playwright, parallel (projects from `product/local-ci.md`): `global` (site-wide settings spec) runs first; `desktop` (Desktop Chrome) runs every other spec; `mobile` (Pixel 7) runs the `@mobile` tests (each panel's responsive spec + every FLOW happy path), which don't run on desktop again. A phase runs its own specs + one `@smoke` flow per panel; the Launch phase runs all | every primary FLOW- |
| Accessibility | @axe-core/playwright on key SCR- | NFR a11y |
| Performance | Lighthouse CI on key pages, plus a simple load script | NFR perf |

## TC rules
- One TC verifies one AC or NFR. Write it as: preconditions, steps, expected result with a number, level, and automated (Y/N).
- Every AC has at least one TC, every US has at least one TC, and every NFR has at least one TC.
- Must-have FRs: 100% automated TCs. Other FRs can be manual if marked so.

## Exit criteria (before production)
- 100% of Must-have TCs pass in local CI (`npm run ci:launch`). 0 open Critical or High defects.
- The launch report has evidence (test name + local CI output, screenshot path or live URL) for every AC.

## Red flags
- A test that only passes when run alone or in a fixed order, uses a hard-coded value that another test or the seed also uses, or waits with a fixed sleep.
- An AC like "works well" or "fast". Send it back to the Product Lead for a number.
