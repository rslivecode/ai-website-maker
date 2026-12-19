# Page Templates (category 11)

Four complete, interactive sites in `library/src/templates/`. They are **compositions of blocks**: open the file, copy the structure, swap content. Each template's `TemplateBar` (demo-only top strip) must be removed in real projects. Preview routes: `/#/templates/tools`, `/#/templates/user-admin`, `/#/templates/storefront`, `/#/templates/super-admin`.

| Template | File | Best for | Composition |
|---|---|---|---|
| Main Tools Website | `ToolsSite.jsx` | Marketing/SaaS/tool/utility/portfolio/agency sites, landing pages | `AnnouncementBar` → `SiteHeader sticky` → `Hero centered` → `TrustedBy` → `Categories` → `PopularTools` → interactive tool demo (`TryATool`) → `HowItWorks` → `Features` → `Stats` → `Testimonials` → `Pricing` → `FAQ` → `BlogLatest` → `CTA` → `Newsletter` → `ContactSection` → `SiteFooter` + `BackToTop` |
| User Admin Panel | `UserAdmin.jsx` | Customer-facing account area, SaaS app workspace, member portal, simple CRM | `AdminShell` (collapsible Dashboard Sidebar + `DashboardHeader`) with pages: Dashboard (`Welcome`, `StatCards`, `AnalyticsOverview`, `RecentActivity`, `QuickActions`, `OrdersTable`), Orders (`FilterToolbar` + `OrdersTable`), Reports, Notifications, Profile (`UserProfile`), Billing (`SubscriptionManagement`), Settings (`AccountSettings`), Help (`HelpCenter`) |
| Storefront Website | `Storefront.jsx` | E-commerce, catalog, marketplace, restaurant/product ordering | `StoreHeader` + view switcher (home / shop / product / cart / checkout). Home: `StoreHero`, `ServiceStrip`, `ProductCategories`, `FeaturedProducts`, `Testimonials`, `RelatedProducts`, `Newsletter`. Shop: `Breadcrumb` + `ProductGrid` (filters). Product: `ProductDetails`, `StoreReviews`. Cart: `ShoppingCart`. Checkout: `Checkout`. Then `TrustBadges`, `StoreFooter`. In a real app replace the `view` state with react-router routes. |
| Super Admin Panel | `SuperAdmin.jsx` | Platform/owner/back-office/multi-tenant admin, ops consoles | `AdminShell` with pages: Overview, Tenants (`DataTable`), Users (`UserManagement`), Roles (`RolePermissions`), Analytics (`ChartCard` + Area/Composed/Funnel/Heatmap), System health (`Progress`, `Trace`, `MarkerDot`), Audit log (`DataTable`), Notifications, Settings (`SystemSettings`) |

## Shared pieces (`templates/shared.jsx`)
- `AdminShell({ current, brand, sections, pages, user, defaultPage })` — responsive admin layout: collapsible `Sidebar` on desktop, `Sheet` drawer on mobile, `DashboardHeader`, theme toggle, page switching by sidebar label. `sections` = `[{ title, items:[{ label, icon, badge }] }]`, `pages` = `{ [label]: <ReactNode> }`.
- `TemplateBar` — demo-only, delete.

## Turning a template into a real project
1. Copy the template + the blocks/ui files it imports (follow imports transitively; see `setup.md`).
2. Replace `TemplateBar`, sample data (no import of `data/sample.js` may remain), brand (`Logo name`), nav links, copy.
3. Replace internal `view`/`page` state with real routing when the project has real URLs (react-router with `BrowserRouter`; the library uses `HashRouter` only so its static preview build runs anywhere). For `AdminShell` (from `templates/shared.jsx`), make it a routed layout: give each sidebar item a `to` path; `active` = the item whose path matches `useLocation()`; `onSelect` calls `navigate(to)` (and closes the mobile drawer); render `<Outlet />` in place of `pages[page]` and drop the `pages`/`defaultPage` props; the header title comes from the active item; account-menu items navigate to their routes, and **Sign out** calls the auth logout and goes to `/login`. Every screen is then reachable, reloadable and shareable at its own URL.
4. Connect real data (API/DB) to `DataTable`, `StatCards`, charts; keep the loading/empty/error states (`DataTable state="loading|empty|error"`, `ChartCard state=...`; `StateTabs` is a preview-only demo helper, never copied).
5. Remove sections/pages the project does not need rather than leaving fake ones.

## Mixing templates
Typical combos: marketing site + user admin (public site + logged-in app), storefront + super admin (shop + back office). Share `index.css`, `ui/`, and `lib/`; keep one `ToastProvider` and one theme init at the root.
