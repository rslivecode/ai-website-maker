---
name: ui-design-system
description: Use this skill for ANY frontend, UI or UX work — building or changing websites, landing pages, web apps, dashboards, admin panels, storefronts/e-commerce, auth screens, forms, tables, charts, or full page templates (React + Tailwind v4). It contains a complete design system plus a library of 178+ ready components and blocks (Design System, Components, Form Elements, Navigation, Overlays & Interactions, Data Display, Website Blocks, Dashboard Blocks, Storefront Blocks, Charts & Analytics, Page Templates). First search the library for what the project needs and reuse it; if something is missing, build it yourself following this design system's rules. Trigger even when the user does not mention "design system".
---

# UI Design System skill

You build frontend/UI for the user's projects. This skill is your single source of truth for visual design, UX behaviour and reusable code. **Never invent a new visual style. Always reuse the library, or extend it with the same tokens and rules.**

Stack: React 19, Vite, Tailwind CSS v4, lucide-react, framer-motion, recharts, react-router-dom (`BrowserRouter` in products; the library preview uses `HashRouter`), tailwind-merge.

## What is in this skill

| Path | Use it for |
|---|---|
| `references/catalog.md` | **Searchable index of all 178 preview sections** across the 11 categories (id, what it is, keywords, demo source file). Start here. |
| `references/components-api.md` | Props signatures of every exported component (ui primitives + blocks). Read before using one. |
| `references/design-system.md` | Tokens, typography, spacing, radius, shadows, control sizes, states, dark mode, a11y, responsive rules. The rules for anything custom. |
| `references/recipes.md` | How to build things the library does NOT have (new component, new block, new page), UX state patterns, project-type blueprints. |
| `references/templates.md` | The 4 full page templates and which project type each fits. |
| `references/setup.md` | How to bootstrap the library into a new or existing project (files to copy, deps, CSS, providers). |
| `library/` | The complete working source (`library/src/ui`, `blocks`, `templates`, `index.css`, `data`, `lib`). **This is what you copy from.** Run it with `npm install && npm run dev` to see every component live. |

The 11 categories: 1 Design System · 2 Components · 3 Form Elements · 4 Navigation · 5 Overlays & Interactions · 6 Data Display · 7 Website Blocks · 8 Dashboard Blocks · 9 Storefront Blocks · 10 Charts & Analytics · 11 Page Templates.

## Workflow (follow in order, every time)

### Step 1 — Understand the project requirement
Write down (briefly, to yourself) the project type (marketing site, SaaS app, admin/dashboard, store, tool site, internal app, mobile-first flow), the pages/screens needed, the data/entities, user roles, and any brand constraints (colors, logo, language/RTL). If something critical is unclear, make a sensible assumption and state it; ask only when the answer changes the architecture.

### Step 2 — Search the library for matches (before writing any UI)
1. Check `references/templates.md`: if a full template fits (tools site, user admin, storefront, super admin) start from it.
2. Break the requirement into pieces (e.g. "navbar, hero, pricing, FAQ, contact form, footer"). For **each** piece, search `references/catalog.md` with Grep using several keywords (synonyms: "price/plan/subscription", "login/sign in/auth", "table/grid/list", "order/checkout/cart").
3. Look through the categories in this order of likelihood for the piece: Page Templates → Website/Dashboard/Storefront Blocks → Components/Forms/Navigation/Overlays/Data Display → Charts → Design System primitives.
4. Open the matching "Demo source" file in `library/src/preview/pages/` to see exactly how the section is composed, and the component file in `library/src/ui|blocks` for props (see `references/components-api.md`).
5. Optionally run the library (`cd library && npm run dev`, routes like `/#/forms/input`) and look at it.

### Step 3 — Reuse (preferred path)
- Copy the needed files into the project (see `references/setup.md`). Always copy the foundations: `index.css`, `lib/cn.js`, `lib/hooks.js`, `lib/theme.js`, `lib/format.js`, `ui/base.jsx`; plus whichever `ui/*` and `blocks/*` files you use. Set `LOCALE` and `CURRENCY` in `lib/format.js` for the project (e.g. `BDT` → `৳`); money, numbers and dates all follow them.
- Import and compose; **replace sample content/data with the project's real content** (copy, images, plans, products, nav links, brand name via `Logo`, colors only through tokens).
- Customize through props, `className` (merged by `cn()`), or by editing the copied block. Do not fork a component into a lookalike.
- Wire real behaviour: routing, API calls, form submission, validation, persistence; the library ships demo state only.

### Step 4 — If nothing fits: build it yourself, in the same system
When the catalog has no match (or only a partial one):
1. Reuse the closest block/component as a base and adapt it, or compose a new one from `ui/*` primitives (Card, Button, Field, Input, Badge, Table, Tabs, Dialog…).
2. Follow `references/design-system.md` strictly: tokens only (no raw hex except where noted), 4px spacing scale, control heights 32/40/44, `rounded-md` controls, `rounded-xl` cards, shadow scale, Inter/JetBrains Mono, lucide icons, both light **and** dark mode, all interaction states, a11y, mobile-first.
3. Follow the patterns in `references/recipes.md` (loading/empty/error states, forms, tables, layout skeletons).
4. Put the new piece where it belongs (`ui/` for generic primitives, `blocks/` for page sections), export it, and keep the same prop conventions (`variant`, `size`, `className`, controlled/uncontrolled via `value`/`defaultValue`/`onChange`).
5. If the user will reuse it across projects, also add a preview entry: `sections = [{ id, title, description, keywords, render }]` in `src/preview/pages/*` and register in `registry.js`; then regenerate/extend the catalog line.

### Step 5 — Verify before declaring done
Run the app and check, in both themes and at ~375px / 768px / 1280px widths:
- No console errors; build passes (`npm run build`).
- Keyboard: Tab order sensible, visible focus ring, Esc closes overlays, Enter/Space activate.
- States exist: hover, focus, active, disabled, loading, empty, error, success where relevant.
- Contrast AA, labels on all inputs, `aria-*` on custom widgets, icon-only buttons have `aria-label`.
- No horizontal scroll on mobile; tables scroll inside their container.
- Dark mode has no white boxes / unreadable text (no hard-coded `#fff`/hex backgrounds).
See the checklist at the end of `references/design-system.md`.

## Non-negotiable rules (summary)

1. **Library first.** Search `catalog.md` before building anything. Say which library pieces you reused.
2. **Tokens, not values.** Colors via `brand-*`, `slate-*`, `success/warning/danger-*`, `var(--surface)`, `var(--chart-*)`. Never hard-code hex for surfaces/text (dark mode would break). Chart series colors come from `CHART_COLORS` in `lib/format.js`; chart chrome (grid/axis/text/track) uses `var(--chart-grid|text|axis|track)`.
3. **One brand hue.** Brand is indigo by default. To rebrand, change only the `--color-brand-*` ramp in the `@theme` block of `index.css` (the dark-mode brand values are derived from it) and `CHART_COLORS[0]` in `lib/format.js`, not component classes.
4. **Use `cn()`** for all class merging; accept `className` on every component.
5. **Control sizing is shared:** sm 32px · md 40px (default) · lg 44px. Buttons, inputs, selects align in rows.
6. **Radii/shadows:** controls `rounded-md`; cards/panels `rounded-xl`; pills `rounded-full`; shadows `xs → xl` for elevation only.
7. **Accessible by default:** semantic HTML, labels via `Field`, `aria-live` for toasts/alerts, focus trap in dialogs, 44px touch targets on mobile primary actions, `prefers-reduced-motion` respected (already global).
8. **Mobile-first and responsive**, container `container-page` (max-w-7xl, px-4/6/8). Collapse multi-column to one column below `lg`.
9. **Dark mode always works** (class `dark` on `<html>`, persisted in `localStorage` key `ui-theme`).
10. **Icons:** lucide-react only, 16/20/24px, decorative icons `aria-hidden`.
11. **Do not ship demo artifacts:** remove `Stage`/preview-shell wrappers, lorem/sample names, placeholder `Acme` branding and fake data from the final project.
12. **Not included in the library by design:** Bangla/other non-Latin font stacks and bKash/Nagad-style local payment UI. If a project needs them, build them following the same rules (add the font to `--font-sans` stack; compose payment-method selection from `RadioGroup cards` + `Field` + `InputOTP`).

## Quick decision table

| User asks for… | Go to |
|---|---|
| Landing / marketing / SaaS site | Website Blocks (`hero`, `features`, `pricing`, `faq`, `cta`, `site header/footer`) + template "Main Tools Website" |
| Login, signup, reset, 2FA | Website Blocks → auth (`Login`, `Signup`, `ForgotPassword`, `TwoFactor`…) |
| Admin panel / dashboard / CRM | Dashboard Blocks + `AdminShell` + templates "User Admin" / "Super Admin" |
| Online store | Storefront Blocks + template "Storefront Website" |
| Tables / lists / data grids | Data Display → `DataTable`, `Table`, `TreeView`, `KanbanBoard` |
| Forms / wizards / surveys | Form Elements → `Field`+`Input`/`Select`/`Combobox`/`DatePicker`, `Stepper`, `Questionnaire` |
| Charts / analytics | Charts & Analytics → `ChartCard` + `*ChartView`, `Sparkline`, `Heatmap` |
| Modals, drawers, menus, toasts | Overlays & Interactions → `Dialog`, `Sheet`, `DropdownMenu`, `useToast` |
| Invoice / receipt / POS / restaurant / booking / attendance / map | Dashboard Blocks (documents) + `blocks/apps.jsx`, `blocks/maps.jsx` |
| Something not listed | Step 4 (build with the design system rules) |
