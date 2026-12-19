# Template: 04 · UX/UI Specification

Lead: UI/UX. First load `../../../ui-design-system/references/templates.md` and Grep `catalog.md` for each screen section.

```markdown
# <Project> — UX/UI Specification
<header line>

## 1. Design foundation
- Design system: `ui-design-system` skill (React 19 + Tailwind v4 tokens). No separate style.
- Starting template(s): <e.g. Tools Site (public) + User Admin (logged-in)>, with reason.
- Brand: name, logo, brand hue → `--color-brand-*` ramp only. Font: Inter (+ Bangla stack if D-0xx).
- Theme: light + dark (persisted `ui-theme`). Primary device: <mobile-first/desktop-first> (D-0xx).

## 2. Panels
A panel is one layout for one audience. The build runs panel by panel, so every screen belongs to exactly one panel.
| ID | Panel | Roles | Layout / starting template | Base route | Auth |
| PNL-01 | Public website (incl. login/register) | Visitor | `templates/ToolsSite.jsx` header + footer | `/` | none |
| PNL-02 | Parent panel | Parent | `templates/UserAdmin.jsx` (AdminShell from `templates/shared.jsx`, routed) | `/app` | role=parent |
| PNL-03 | Admin panel | Admin | `templates/SuperAdmin.jsx` (AdminShell from `templates/shared.jsx`, routed) | `/admin` | role=admin |

## 2b. Sitemap
<indented list of routes grouped by PNL>

## 3. User flows
| ID | Persona | Steps (→) | Step target | Screens | FR |
| FLOW-001 | Parent | Home → Search → Tutor profile → Book slot → Confirm | ≤ 4 steps, < 3 min | SCR-001, SCR-003, SCR-004 | FR-005, FR-007 |

## 4. Screen list
| ID | Screen | Panel | Route | Roles | Library source | FR | States |
| SCR-001 | Home | PNL-01 | `/` | Visitor | `templates/ToolsSite.jsx` sections: SiteHeader, Hero, HowItWorks, FAQ, SiteFooter | FR-00x | static |
| SCR-005 | My bookings | PNL-02 | `/app/bookings` | Parent | `ui/data.jsx → DataTable` + `blocks/dashboard.jsx → FilterToolbar` | FR-00x | loading, empty, error |

## 5. Key screen notes
<Only for complex screens: layout blocks top→bottom, primary action, interactions. All visible text lives in `07-content-seo.md`.>

## 6. Design rules (project-specific)
- Control sizes 32/40/44, `rounded-md` controls, `rounded-xl` cards, tokens only (see design-system.md).
- Every data screen has loading/empty/error states, and every form shows field-level errors.
- A11y: WCAG 2.2 AA, keyboard-complete flows, visible focus, labels on all inputs (NFR-0xx).
- Responsive checks at 375 / 768 / 1280 px with no horizontal scroll.
- Content: all copy, formats and SEO meta come from `07-content-seo.md`.

## 7. Custom components
| Name | Why the library doesn't cover it | Built from | Screens |
<Write "None" if everything comes from the library.>
```

Checklist: every SCR has exactly one PNL, at least one FR and a library source; every PNL has at least one SCR; every Must FR facing a user has a SCR; flows have numeric targets.
