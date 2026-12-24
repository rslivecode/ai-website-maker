# Launch report template (1 page) → `project-docs/launch-report.md`

Filled in during the Launch phase by the executing agent. Every row needs evidence. A row without evidence counts as **Fail**.

```markdown
# <Project> — Launch Report
Version vX.Y.Z · Date · Production: <url> · Local CI: `npm run ci:launch` at commit <hash>

## Result: <GO / NO-GO>  (Pass x / y · Must failures: n)

| AC / NFR | Criterion (measurable) | Target | Actual | Pass/Fail | Evidence |
|---|---|---|---|---|---|
| AC-001 | Register sends verification email | ≤ 60 s | 12 s | Pass | TC-001 passed in `npm run ci:launch` (commit abc1234) |
| NFR-001 | API p95 latency | < 500 ms @ 10 connections (TECH-08 = A) | 310 ms | Pass | `node e2e/load.mjs` output table |
| NFR-005 | Accessibility | 0 serious axe violations | 0 | Pass | axe step in `npm run ci:launch`, screenshot `project-docs/evidence/a11y.png` |

## Launch checklist
<Copy of doc 06 §6 with every box ticked and a link per item.>

## Known issues
| Defect | Severity | Decision (fix-by / accepted by Owner) |

Sign-off: Owner ☐  Date: ____
```

Rules: list every AC and every NFR. Evidence means a test name plus the local CI result and commit, a screenshot path, or a live URL. Write GO only if all Must rows pass and there are 0 Critical/High defects.
