# UI Preview Library

A reusable design-system and website-block preview library built with **React 19, Vite, Tailwind CSS v4, Lucide icons, Framer Motion and Recharts**.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Structure

| Path | Purpose |
| --- | --- |
| `src/index.css` | Design tokens (`@theme`): brand/semantic colors, radii, shadows, fonts, heading classes |
| `src/ui/` | Reusable primitives: `base` (button, badge, card…), `forms`, `overlays`, `nav`, `data`, `charts`, plus `flow` (stepper, timeline, rating), `datetime` (date range, time), `dnd` (sortable list, Kanban), `calendar`, `editor` (rich text), `tree` (tree view, org chart), `theme` |
| `src/blocks/` | Composable website, auth, dashboard, storefront and misc page blocks. `documents` (invoice, receipt), `apps` (POS, restaurant, reservation, recharge, attendance, class routine), `maps` (map, store locator) |
| `src/preview/` | Preview shell (sidebar, search, Ctrl/⌘K), registry, and one page file per category |
| `src/templates/` | The four full page templates (tools site, user admin, storefront, super admin) |
| `src/data/sample.js` | Sample data for charts, tables, the store, calendar events (relative to today), Kanban and invoices |
| `src/lib/` | `cn`, hooks (`useAutoPlace` for viewport-aware popovers), `date` helpers, `theme` |

## What's included

- **Design system, components, forms, navigation, overlays, data display**: buttons to command menu, data table, charts.
- **Workflow components**: Stepper, Timeline, Rating, Date range and Time picker, Rich text editor, Drag and drop list, Kanban board, Full calendar (month/week/day), Tree view, Org chart.
- **Blocks**: website, dashboard, storefront, plus Invoice, POS receipt, POS screen, Restaurant menu and order, Table reservation, Mobile recharge flow, Attendance sheet, Class routine, Interactive map, Store locator.
- **Charts** and **4 full templates** (tools site, user admin, storefront, super admin).
- **Dark mode**: toggle in the sidebar and in template bars. The choice is saved in `localStorage` (`ui-theme`) and applied before first paint.

Not included on purpose: Bangla font support and bKash/Nagad-style payment UI.

## Dark mode

Tokens are remapped under `.dark` in `src/index.css`, so existing `slate-*`, brand and semantic classes adapt automatically. Use CSS variables (`var(--surface)`, `var(--chart-*)`, `var(--map-*)`) instead of hard-coded hex values in new components.

## Printing

`printElement(el)` in `src/blocks/documents.jsx` prints only that element (forces light theme, then restores). Mark non-printing controls with `no-print`.

## Notes

- The map is an illustrative SVG with no network dependency. For real tiles, replace its SVG layer with Leaflet or Mapbox.
- The rich text editor uses `contentEditable` and `execCommand`. Sanitize its HTML on the server before storing or rendering it for other users.

## Adding a preview

Create or edit a file in `src/preview/pages/` and export `sections = [{ id, title, description, keywords, render }]`.
Register it in `src/preview/registry.js` — it automatically appears in the sidebar, search and command palette.

## Design rules

- Control heights: `sm` 32px · `md` 40px · `lg` 44px (buttons, inputs and selects share them).
- Radii: controls `rounded-md`, cards `rounded-xl`. Shadows: `shadow-xs` → `shadow-xl`.
- Use `cn()` from `src/lib/cn.js` (tailwind-merge) so `className` overrides win.
- Every interactive control supports keyboard use and exposes ARIA roles/labels.

Routes use a hash router (`/#/components`) so the build can be hosted from any static folder.
