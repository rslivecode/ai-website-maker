# Setup: bring the library into a project

`library/` (next to this skill's SKILL.md) is a complete Vite app. Its `src/ui`, `src/blocks`, `src/templates`, `src/lib`, `src/data`, `src/index.css` are the reusable parts. `src/preview/` is only the demo browser (do NOT copy it into products, except as a reference).

## A. New project (React + Vite)
```powershell
npm create vite@latest my-app -- --template react
cd my-app
npm i react-router-dom framer-motion lucide-react recharts tailwind-merge
npm i -D tailwindcss @tailwindcss/vite
```
`vite.config.js`:
```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({ plugins: [react(), tailwindcss()] })
```
Copy from `library/`:
- `src/index.css` (tokens, dark mode, headings, scrollbars, org-chart, print) — **always**
- `src/lib/*` (`cn.js`, `hooks.js`, `theme.js`, `date.js`, `format.js`) — **always**. Set `LOCALE` and `CURRENCY` in `format.js` (e.g. `'en-IN'` + `'BDT'` → `৳1,50,000`).
- `src/ui/base.jsx` — **always**; other `src/ui/*.jsx` as needed (`forms`, `nav`, `overlays`, `data`, `charts`, `flow`, `datetime`, `dnd`, `calendar`, `editor`, `tree`, `theme`)
- `src/blocks/*.jsx` needed (check imports: blocks import `ui/*`, `blocks/common.jsx`, `lib/format.js`; a few demo blocks also import records from `data/sample.js`)
- Never ship `src/data/sample.js`. If a copied block imports records from it (`dashboard.jsx`, `marketing.jsx`, `store.jsx`, `SuperAdmin.jsx`), change that block to take the data as props or from the API, then delete the import.
- `src/templates/*` only when starting from a template (`shared.jsx` needed for the admin ones)

`index.html` `<head>` (fonts + no-flash theme):
```html
<script>try{var t=localStorage.getItem("ui-theme");if(t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}}catch(e){}</script>
<link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
```
`src/main.jsx`:
```jsx
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'   // real URLs; HashRouter is only for the static library preview
import App from './App.jsx'
import { ToastProvider } from './ui/overlays.jsx'
import './index.css'
import { initTheme } from './lib/theme.js'
initTheme()
createRoot(document.getElementById('root')).render(<BrowserRouter><ToastProvider><App /></ToastProvider></BrowserRouter>)
```
`ToastProvider` is required wherever `useToast()` is used (also used inside some blocks). `BrowserRouter` needs the host to serve `index.html` for unknown paths (SPA fallback); `vite preview` already does.

## B. Existing project
- Already Tailwind v4 + React: merge `index.css` tokens (`@theme` block, `:root`/`.dark` blocks, `@layer base/components`) into the existing stylesheet without deleting the project's own rules; install missing deps.
- Tailwind v3 project: upgrade to v4 (`@import "tailwindcss"`, `@tailwindcss/vite`) — the tokens use v4 `@theme`. Do not mix.
- Not React (Vue/Svelte/plain HTML/PHP/Laravel Blade): keep the **design rules and tokens** (`design-system.md`, `index.css`) and re-implement the markup using the exact Tailwind class strings from the library components (they are plain Tailwind classes — open the component source and translate). Use the same states, sizes and a11y.
- Next.js: add `'use client'` to components that use state/hooks/framer-motion; keep `ToastProvider` in a client layout wrapper; apply the theme script in the root layout `<head>`.
- TypeScript: the library is plain JSX; rename to `.tsx` and add prop types when copying, keep prop names identical.

## C. Run the library to browse it
```powershell
cd library
npm install
npm run dev -- --port 5173
```
Open `http://localhost:5173/#/design-system`, `/#/components`, `/#/forms`, `/#/navigation`, `/#/overlays`, `/#/data-display`, `/#/website-blocks`, `/#/dashboard-blocks`, `/#/storefront-blocks`, `/#/charts`, `/#/templates`. Ctrl/⌘K opens search across all 178 sections. Section deep link: `/#/<category-id>/<section-id>` (ids in `catalog.md`).

## D. Adding a new reusable piece to the library
1. Primitive → `src/ui/<file>.jsx`; page-level block → `src/blocks/<file>.jsx`.
2. Add a demo: in `src/preview/pages/*.jsx` export `sections = [{ id, title, description, keywords, render }]` (use `Stage`, `Row`, `Grid`, `BlockFrame`, `StateTabs` from `preview/kit.jsx`).
3. Register it in `src/preview/registry.js` (category array) — it then appears in sidebar, search and command palette.
4. Run `npm run docs` in `library/`: it regenerates `references/catalog.md` and the signatures in `references/components-api.md` (never edit those lists by hand).
5. Run `npm run lint` in `library/`: it must pass with no warnings, so the files a project copies never fail that project's lint (no unused imports or variables).

## E. Dependency map (what needs what)
- `charts.jsx` → recharts, `lib/format.js` (colors, compact numbers) · `calendar/dnd/editor/tree/flow/datetime` → only `base`, `forms`, `lib/*`
- `overlays.jsx` / `nav.jsx` → framer-motion, `lib/hooks.js` (`useOutside`, `useEscape`, `useAutoPlace`)
- `blocks/*` → `ui/*`, `blocks/common.jsx`, `lib/format.js` (demo records from `data/sample.js` in dashboard/marketing/store); `blocks/documents.jsx` → `printElement` (print stylesheet in `index.css`)
- `blocks/maps.jsx` → no network (illustrative SVG map). For real maps swap in Leaflet/Mapbox.
- `editor.jsx` uses `contentEditable`/`execCommand`: sanitize HTML server-side before storing/rendering.
