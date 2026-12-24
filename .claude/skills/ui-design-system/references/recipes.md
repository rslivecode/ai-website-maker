# Recipes: building what the library does not have

Use when `catalog.md` has no (or only a partial) match. Always build from `ui/*` primitives and the rules in `design-system.md`.

## 1. Fallback procedure
1. Find the **nearest** library thing (Grep `catalog.md` for related words) and read its source — copy its class patterns.
2. Compose from primitives: `Card*`, `Button`, `Badge`, `Avatar`, `Field`+`Input/Select/...`, `Table`/`DataTable`, `Tabs`, `Dialog/Sheet`, `Alert`, `EmptyState`, `Skeleton`, `Progress`, `Item`, `Separator`.
3. Layout with Tailwind grid/flex, `container-page`, `Band`, `SectionHeader` for website sections.
4. Add all states and both themes. Responsive first.
5. If reusable: put in `ui/` (generic) or `blocks/` (page section) and add a preview section + catalog row.

## 2. Page skeletons

**Marketing page**: `AnnouncementBar?` → `SiteHeader` → `main` → `Hero` → proof (`TrustedBy`/`Stats`) → value (`Features`/`HowItWorks`/`Benefits`) → social proof (`Testimonials`) → `Pricing` → `FAQ` → `CTA` → `SiteFooter`. Each section is a `Band` with `SectionHeader` (eyebrow, title, description). Alternate `Band tone` (white / slate) for rhythm. One primary CTA repeated (hero, pricing, final CTA).

**App / dashboard page**: `AdminShell` (sidebar + header) → page title (`h1`) + actions → `StatCards` row → main grid (`grid gap-6 xl:grid-cols-3`, charts span 2) → data table (`DataTable` with toolbar/filter/pagination). Settings pages: left sub-nav `Tabs` + `Card` per group with `Switch`/`Field`.

**Detail page**: `Breadcrumb` → header (title, `Badge` status, actions) → `Tabs` (Overview / Activity / Settings) → two-column (content + `Card` sidebar of metadata `Item`s).

**List/index page**: `FilterToolbar` (search `SearchInput`, filters `Select`, view toggle `ToggleGroup`, primary `Button`) → `DataTable` or card grid → `Pagination` → `EmptyState` when no results.

**Form page**: `Card` with `Field`s in a `grid gap-4 md:grid-cols-2`; long forms → `Stepper` + sections or `Questionnaire`; sticky footer with `Cancel` (outline/ghost) and `Save` (primary, `loading` while submitting); `Alert variant="error"` summary at top on failure; success → `toast({ variant: 'success', title: ... })`/redirect.

**Auth page**: centered `AuthCard` (`Login`, `Signup`, `ForgotPassword`, `ResetPassword`, `EmailVerification`, `TwoFactor`) on `bg-slate-50`; show password toggle, `StrengthMeter` on signup, `InputOTP` for codes.

**Error/empty pages**: `StatusPage` (`NotFound`, `ServerError`, `Maintenance`, `EmptyStatePage`).

## 3. UX state patterns
| Situation | Pattern |
|---|---|
| First load of data | `Skeleton` matching final layout (no spinner-only pages) |
| No data yet | `EmptyState` with icon, one-line explanation, primary action |
| Zero search results | `EmptyState compact` + "Clear filters" action |
| Request failed | `Alert variant="error"` or error state with **Retry** button; keep previous data if possible |
| Save succeeded | `useToast` success (auto-dismiss), keep user in place |
| Destructive action | `AlertDialog destructive` naming the object; offer undo toast when feasible |
| Long operation | `Progress`/`Stepper`, disable the trigger, show `loading` |
| Unsaved changes | Confirm on leave via `AlertDialog` |
| Permissions | Hide what the role can't use; disable with tooltip explaining why when discoverability matters |
| Pagination vs infinite | Admin/tables → `Pagination`; feeds → "Load more" button (accessible) |
| Dates/numbers | `Intl`-formatted; relative time with absolute in a `Tooltip`; currency with symbol, `tabular-nums` |

## 4. Form UX rules
Label above input (never placeholder-only); hint below; error replaces hint in `danger`; mark required with `*` (via `Field required`); correct `type`/`inputMode`/`autoComplete`; group related fields; primary action right-aligned (or full-width on mobile); preserve input on error; disable submit only while submitting (not for invalid) so errors can be surfaced; use `Combobox` for >7 options or searchable lists, `Select`/`DropSelect` for shorter lists, `RadioGroup cards` for 2–4 big choices, `Switch` for instant settings, `Checkbox` for form-submitted options.

**No browser-drawn UI.** It ignores the design system and dark mode. Use the library piece instead:

| Never | Use |
|---|---|
| `<select>`, `<datalist>` | `Select`, `DropSelect`, `Combobox` |
| `<input type="checkbox">`, `<input type="radio">` | `Checkbox`, `Switch`, `RadioGroup` |
| `<input type="date">`, `type="time"` | `DatePicker`, `DateRangePicker`, `TimePicker` |
| visible `<input type="file">` | `FileUpload`, or a `Button` that clicks a hidden input |
| `alert()`, `confirm()`, `prompt()` | `useToast()`, `AlertDialog`, `Dialog` with a `Field` |
| `title="…"` tooltips | `Tooltip` |
| browser validation bubbles | `<form noValidate>` plus `Field error` |
| `<progress>`, `<details>` | `Progress`, `Accordion` |

## 5. Table/list UX rules
Left-align text, right-align numbers; sticky header for long tables; sortable columns via `TH sort`; row selection with bulk action bar; status as `Badge`; row actions in `DropdownMenu` (icon button `aria-label="Row actions"`); mobile: horizontal scroll or switch to stacked `Card` list at `<md`.

## 6. Writing and microcopy
Sentence case for UI text; verbs on buttons ("Save changes", "Create project", not "OK/Submit"); error = what happened + how to fix; no jargon; consistent terms; empty states invite the next action; numbers with units; keep headings short.

## 7. Project-type blueprints (pick pieces from `catalog.md`)
- **SaaS product**: marketing (Tools template) + auth blocks + User Admin template (+ `SubscriptionManagement`, `AccountSettings`).
- **E-commerce**: Storefront template + `ProductFilters`, `ProductDetails`, `ShoppingCart`, `Checkout` + back office via Super/User Admin (`OrdersTable`, `Reports`).
- **Internal tool / ERP / CRM**: `AdminShell` + `DataTable`, `KanbanBoard`, `FullCalendar`, `Stepper`, `DateRangePicker`, charts.
- **Restaurant / POS / booking**: `blocks/apps.jsx` (`POSScreen`, `RestaurantMenu`, `ReservationForm`) + `Receipt`/`Invoice` (print via `printElement`).
- **School / HR**: `AttendanceSheet`, `ClassRoutine`, `FullCalendar`, `OrgChart`, `TreeView`, `UserManagement`.
- **Telecom / fintech top-up flow**: `RechargeFlow` (adapt to local payment methods: `RadioGroup cards`).
- **Blog / docs / help**: `BlogLatest`, `BlogArticle`, `HelpCenter`, `SearchResults`, `CommandMenu`, `TreeView` sidebar.
- **Portfolio / agency**: `Hero`, `Gallery`, `Services`, `Testimonials`, `TeamMembers`, `ContactSection`.
- **Chat / AI UI**: `MessageScroller`, `Message`, `Bubble`, `TypingIndicator`, `Trace`, `CodeBlock`.
- **Store locator / maps**: `LocationMap`, `StoreLocator`.

## 8. Anti-patterns (never)
Raw hex colors for surfaces/text · new color hues or fonts · inline `style` for spacing/colors that tokens cover · heights other than 32/40/44 for controls · placeholder-only labels · removing focus outlines · modals without Esc/focus trap · tables that break the mobile layout · fake lorem/demo data in delivery · duplicating a library component under a new name · light-only styling · icon-only buttons without `aria-label` · using `Stage`/`TemplateBar`/preview shell in product code.
