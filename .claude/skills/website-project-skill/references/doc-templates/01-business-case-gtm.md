# Template: 01 · Business Case & Go-To-Market

Lead: Business Ops + Product Lead · §7 Marketing: Brand, Content & SEO. Target 2–3 pages; each ops area gets a short section. Expand Finance/Legal only if `modules/payment.md` or `modules/personal-data.md` is on.

Facts rule: every market size, competitor price, fee or law cites a source (`[n] Title — URL (accessed YYYY-MM-DD)`) or is marked `ASSUMPTION` with an `ASM-` row in §11.

```markdown
# <Project> — Business Case & Go-To-Market
<header line>

## 1. Executive summary
<5 lines: problem, solution, target market, revenue model, MVP launch target.>

## 2. Market & competition
| Alternative today | Strength | Weakness | Our difference | Source |
<3–5 real alternatives: competitors, Facebook groups, manual process. Source = `[n]` or `ASM-0xx`.>

## 3. Success metrics
| ID | Metric | Target | Window | Data source | Source |
| KPI-001 | Confirmed bookings | 150 | first 90 days after launch | bookings table, status=confirmed | D-00x |

## 4. Financial plan
> Draft prepared by an AI agent. Not legal, tax or financial advice. Review with a professional.

### 4.1 Revenue model
<model, prices, who pays; cite D-.>
### 4.2 Running costs (monthly)
| Item | Provider | Low | High | Note |
### 4.3 12-month projection
<Small table by quarter: users, transactions, revenue, cost, net. State the assumptions as D-/KPI- links.>

## 5. Risks
| ID | Risk | Likelihood | Impact | Mitigation | Source |

## 6. Legal & compliance
> Draft prepared by an AI agent. Not legal advice. Review with a lawyer.

<Bullets: ToS, Privacy Policy (FR links), jurisdiction, cookies, data retention. One line each unless a module is on.>

## 7. Marketing plan
<Value proposition (1 sentence), launch headline, 2–3 channels table: channel | action | weekly target | KPI.>

## 8. Sales
<Self-serve, or a telecaller/outreach script (opener, 2 qualifying questions, pitch, 2 objections + answers, close). Write N/A with a reason if self-serve only.>

## 9. Support operations
<Channel, hours, first-response target, top 5 FAQ topics, escalation path.>

## 10. Billing operations
<Who pays whom, when, invoices/receipts, refunds. N/A with reason if no money flows through the site.>

## 11. Assumptions to validate
| ID | Assumption | Used in | How and when to validate |
| ASM-001 | 30% of visitors arrive from Facebook groups | §7, KPI-002 | Check analytics 30 days after launch |
<Write "None: every fact above is sourced or decided by the Owner" if empty.>

## Sources
[1] Title — URL (accessed YYYY-MM-DD)
```

Checklist: every KPI is numeric with a window; costs cover every third-party service in the SRS; no section is padded.
