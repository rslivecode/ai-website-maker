# Template: 02 · Product Requirements Document (PRD, BRD merged)

Lead: Product Lead · Review: Architect, UI/UX, Business Ops · Write this first, because other docs link to its IDs.

```markdown
# <Project> — Product Requirements Document
<header line from traceability.md>

## 1. Vision & problem
<2–4 sentences: the problem, for whom, why now, why us. Cite D- IDs.>

## 2. Personas
| Persona | Role in system | Goal | Pain today | Primary? |
<one row per persona; real context such as city, device, frequency>

## 3. Business requirements
| ID | Business requirement (outcome) | Priority | Source | KPI |
| BR-001 | <outcome stated in business terms> | Must | D-00x | KPI-00x |

## 4. Scope
**In scope (MVP):** <bullets with FR IDs>
**Out of scope / Later:** <bullets, each with reason or D- ID>

## 5. Functional requirements
<Group by area (Auth, Search, Booking, Admin…): one `### 5.x <Area>` heading and table per area, each with the same `| ID | … |` header. One behaviour per row; each FR ID in one table only.>
| ID | The system shall… | Priority (MoSCoW) | Source | Roles |
| FR-001 | allow a visitor to register with email and password | Must | BR-001 | Visitor |

## 6. Non-functional requirements
| ID | Category | Requirement (measurable) | Source | Verification |
| NFR-001 | Performance | p95 API latency < 500 ms for reads at 10 concurrent connections (TECH-08 = A) on the local production build with seed data | BR-00x | `e2e/load.mjs` in `npm run ci:launch` (TC-0xx) |
<Default numbers come from `product/quality-bar.md`; change them only with a D- reason. Cover these categories: performance, availability, security, privacy, accessibility (WCAG 2.2 AA), SEO, browser/device support, localisation, backup/recovery.>

## 7. Acceptance criteria
| ID | For | Given / When / Then | Measure |
| AC-001 | FR-001 | Given a new email, when the visitor submits valid data, then an account is created and a verification email is sent within 60 s | email received ≤ 60 s |

## 8. Business rules & assumptions
<Numbered rules (cancellation window, commission %, limits), each citing a D- ID. Write "Assumptions: none" if all were confirmed by MCQ.>

## 9. Analytics events
| Event | Trigger | Properties | Feeds KPI |

## Appendix A — Decision log
| ID | Question | Decision | Consequence |
| D-001 | Q1.1 [IDEA-02] Website type | Marketplace (parents + tutors) | Two personas; needs verification flow |
```

Checklist before saving: every BR has a KPI; every FR has a source BR and at least one AC; out-of-scope is explicit; no requirement says "etc." or "and/or".
