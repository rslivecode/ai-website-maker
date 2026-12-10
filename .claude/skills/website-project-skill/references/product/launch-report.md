# Launch report template (1 page) → `project-docs/launch-report.md`

Filled in during Phase 4 by the executing agent. Every row needs evidence. A row without evidence counts as **Fail**.

```markdown
# <Project> — Launch Report
Version vX.Y.Z · Date · Staging: <url> · Production: <url> · CI run: <url>

## Result: <GO / NO-GO>  (Pass x / y · Must failures: n)

| AC / NFR | Criterion (measurable) | Target | Actual | Pass/Fail | Evidence |
|---|---|---|---|---|---|
| AC-001 | Register sends verification email | ≤ 60 s | 12 s | Pass | TC-001 in CI run #123 (link) |
| NFR-001 | API p95 latency | < 500 ms @50 VU | 310 ms | Pass | k6 output artefact (link) |
| NFR-005 | Accessibility | 0 serious axe violations | 0 | Pass | playwright-report/axe (link), screenshot |

## Launch checklist
<Copy of doc 06 §6 with every box ticked and a link per item.>

## Known issues
| Defect | Severity | Decision (fix-by / accepted by Owner) |

Sign-off: Owner ☐  Date: ____
```

Rules: list every AC and every NFR. Evidence means a test name plus a CI run link, a screenshot path, or a live URL. Write GO only if all Must rows pass and there are 0 Critical/High defects.
