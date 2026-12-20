# Design System (category 1): the rules

Source of truth: `library/src/index.css` (tokens) and the demo pages `library/src/preview/pages/design-system.jsx`. When you build anything custom, obey this file.

## 1. Color
One brand hue (indigo), one neutral ramp (slate), four semantic colors. Tailwind v4 `@theme` tokens in `index.css`.

| Role | Tokens | Notes |
|---|---|---|
| Brand | `brand-50…900` (500 `#6366f1`, **600 `#4f46e5` = primary action**, 700 hover, 800 active) | White on brand-600 = 6.3:1 |
| Neutral | `slate-50…950` | Page bg `slate-50`; surface `bg-white`; muted fill `slate-100`; borders `slate-200` (inputs `slate-300`); text `slate-900`, secondary `slate-600`, tertiary/caption `slate-500` (4.8:1 on white, minimum for text) |
| Success | `success-50/600/700` (`#059669`) | Confirmations, positive deltas, "online" |
| Warning | `warning-50/600/700` (`#d97706`) | Cautions, pending |
| Danger | `danger-50/600/700` (`#dc2626`) | Errors, destructive actions |
| Info | `sky-50/200/600/900` | Informational alerts |
| Chart series | `CHART_COLORS` in `lib/format.js`: `#4f46e5 #0d9488 #d97706 #e11d48 #0284c7 #7c3aed` | Chrome: `var(--chart-grid|text|axis|track)` |
| Map | `var(--map-land|water|park|road)` | |
| Surface | `var(--surface)` (white / `#0f172a` in dark) | Use for custom backgrounds that must flip |

Rules: use semantic tint pairs for status (`bg-success-50 text-success-700 ring-emerald-200`); never convey meaning with color alone (add icon/text); one primary button per view area; destructive = `danger`; do not introduce new hues. **Rebrand** = edit only `--color-brand-*` in the `@theme` block of `index.css` (the `.dark` brand values are derived from that ramp) and `CHART_COLORS[0]` in `lib/format.js`. Currency, number and date format = `LOCALE` / `CURRENCY` in `lib/format.js`.

## 2. Typography
Fonts: `Inter` (UI) and `JetBrains Mono` (code/numeric ids) via `--font-sans`, `--font-mono`. Weights 400/500/600/700. For other scripts (e.g. Bangla) prepend a suitable font to `--font-sans` (not bundled).

| Class | Size/line | Weight | Use |
|---|---|---|---|
| `.h-display` | 36→48 / 56 (`sm:`) | 700, tight tracking | Hero headline only |
| `.h1` | 30/36 | 700 | Page title |
| `.h2` | 24/32 | 600 | Section title |
| `.h3` | 20/28 | 600 | Sub-section |
| `.h4` | 16/24 | 600 | Card title |
| `.lead` | 18/28 | 400, slate-600 | Intro paragraph |
| body | `text-sm` 14/20 | 400, slate-700 | Default UI text |
| `.muted` | 14, slate-500 | | Secondary text |
| caption | `text-xs` 12/16 | 500, slate-500 | Helper, meta, timestamps |

One `h1` per page; do not skip heading levels. Max line length ~65–75ch for prose (`max-w-prose`/`max-w-2xl`). Numbers in tables: `tabular-nums`.

## 3. Spacing, layout, radius, elevation
- Spacing: 4px base (`1,2,3,4,6,8,12,16` → 4…64px). Card padding `p-5` (compact `p-4`), section vertical rhythm `py-16 sm:py-20` (blocks use `Band`), gaps `gap-3/4/6`.
- Container: `.container-page` = `mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8`.
- Radius: controls `rounded-md` (8px) · small chips `rounded-sm` · panels `rounded-lg` (12) · **cards `rounded-xl` (16)** · pills/avatars `rounded-full`.
- Shadow: `shadow-xs` (cards, buttons) → `shadow-sm` → `shadow-md` (hover cards, popovers) → `shadow-lg` (menus) → `shadow-xl` (dialogs). Prefer borders + xs shadow; elevate only floating things.
- Cards: `rounded-xl border border-slate-200 bg-white shadow-xs`, interactive cards add `hover:shadow-md`.

## 4. Control sizing (shared by Button, Input, Select, DatePicker…)
`sm` 32px · **`md` 40px (default for forms)** · `lg` 44px (hero CTAs, mobile primary). Icon buttons 40/32 square. Density: `sm` in tables/toolbars. Icon size inside controls 14–16px.

## 5. Interaction states (all required)
default · hover · focus-visible · active · disabled · loading · success · error.
- Focus: global `:focus-visible { outline: 2px solid brand-600; outline-offset: 2px }` — never remove outlines.
- Disabled: `opacity-50` + no pointer events (+ `aria-disabled`).
- Loading: `Button loading` (spinner, `aria-busy`), `Skeleton` for content, `Spinner` for inline.
- Validation: `Field` with `error` / `success` / `hint`; inputs take `invalid` / `valid`. Validate on blur/submit, clear on fix; error text says how to fix it.
- Async data views: provide **loading, empty (`EmptyState`), error (with retry), and ready** states (`DataTable state`, `ChartCard state`; `StateTabs` in `preview/kit.jsx` only demos them and is never copied).
- Feedback: `useToast()` for transient confirmations; `Alert` for persistent inline messages; `AlertDialog` for destructive confirmation.

## 6. Iconography
`lucide-react`, sizes 16/20/24 (32 for illustrations/empty states), stroke default. Decorative → `aria-hidden`; icon-only buttons → `aria-label` (+ `Tooltip` optional). Pair with text labels for primary navigation.

## 7. Responsive (mobile-first)
Breakpoints: base 0 · `sm` 640 · `md` 768 · `lg` 1024 · `xl` 1280. Multi-column → single column below `lg`. Navbars collapse to `Sheet`/drawer menu; sidebars become drawers; data tables scroll horizontally inside their container (`overflow-x-auto`), never the page. Touch targets ≥ 40px (primary actions 44px). Test 375 / 768 / 1280.

## 8. Dark mode
Class strategy: `dark` on `<html>`; key `ui-theme` in localStorage; follows OS until user chooses. The slate/brand/semantic tokens are **remapped** under `.dark` in `index.css`, so components written with tokens need no `dark:` variants.
- Do: `bg-white`, `bg-slate-50`, `text-slate-900`, `border-slate-200`, `var(--surface)`, token colors.
- Don't: `#fff`/`#000`/raw hex for backgrounds or text; `bg-gray-*`; `text-black`. If a surface must stay white-on-dark-intent (e.g. buttons on a brand gradient) use explicit `[#ffffff]` like the `Welcome` block does.
- Intentionally dark surfaces (`bg-slate-900` tooltips/code/bars) keep a light-on-dark palette automatically.
- Add the `ThemeToggle`/`ThemeSwitch` somewhere reachable (header). Check every new component in both themes.

## 9. Motion
framer-motion for overlays/accordion/carousel/toasts: 150–250ms, ease-out, opacity+small translate/scale. `prefers-reduced-motion` is globally honored in `index.css`. No decorative infinite animation except spinners/skeleton/pulse indicators.

## 10. Accessibility rules
- Semantic landmarks: `header`, `nav aria-label`, `main#main`, `footer`; a "Skip to content" link.
- Every input has a visible `Label` (via `Field`); required marked; errors linked and announced (`role="alert"` on error `Alert`).
- Custom widgets expose the right ARIA role/state (`tablist/tab`, `dialog aria-modal`, `menu`, `combobox`, `switch`, `progressbar`…) — the library components already do; keep that when editing.
- Keyboard: all interactive reachable; arrow-key navigation in menus/tabs/radio/listbox; `Esc` closes overlays; dialogs trap and restore focus.
- A custom `role="radiogroup"` (one not built with `RadioGroup`) gets `onKeyDown={radioKeys}` and `tabIndex={radioTabIndex(i, checkedIndex)}` on each radio, both from `lib/hooks.js`. A toggle button keeps one fixed `aria-label` and shows its state only through `aria-pressed`.
- Contrast AA: text ≥ 4.5:1 (≥ 3:1 for large text/UI borders). `slate-400` is for decorative/disabled only.
- Images: meaningful `alt`, decorative `alt=""`. Charts: provide the table/summary (`ChartCard` has `summary` and `table` support).
- Don't rely on hover only; provide tap/keyboard equivalents.

## 11. Code conventions
- `cn()` from `lib/cn.js` (tailwind-merge) for all class composition; accept and forward `className`, `...rest`.
- Props: `variant`, `size`, `disabled`, `loading`, `invalid/valid`, `className`; controlled + uncontrolled (`value`/`defaultValue`/`onChange`); `useControlled` from `lib/hooks.js`.
- Floating panels use `useAutoPlace` (keeps within viewport); outside-click/escape via `useOutside`/`useEscape`.
- Unique ids via React `useId()` only: a module counter gives different ids on the server and in the browser, which breaks hydration.
- Keep components small and composable (compound parts like `Card`, `CardHeader`, `CardContent`).
- Lists need stable `key`s; avoid layout shift (reserve space with `Skeleton`, `AspectRatio`).

## 12. Final checklist (run before finishing any UI task)
- [ ] Searched `catalog.md` and reused library pieces where they existed
- [ ] Only tokens/classes from this system; no stray hex, no new fonts/hues
- [ ] Sizes 32/40/44, radii and shadows per scale; spacing on the 4px grid
- [ ] Hover/focus/active/disabled/loading/empty/error/success covered
- [ ] Light **and** dark mode checked; no white boxes in dark
- [ ] 375 / 768 / 1280 checked; no horizontal page scroll
- [ ] Keyboard-only run-through works; focus visible; ARIA correct; labels present
- [ ] Contrast ≥ AA; color not sole signal
- [ ] Demo/sample content and `TemplateBar`/`Stage` wrappers removed; real copy/data in place
- [ ] No console errors; `npm run build` passes
