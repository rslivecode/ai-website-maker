import { useState, useRef, useEffect, useId, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronRight, ChevronLeft, ChevronDown, Search, MoreHorizontal, CornerDownLeft, GripVertical, Menu as MenuIcon, X, PanelLeftClose, PanelLeft } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { useOutside, useEscape, useControlled, useAutoPlace, useIsClient } from '../lib/hooks.js'
import { Button, Kbd, Tooltip } from './base.jsx'
import { MenuItems } from './overlays.jsx'

/** Inert link for previews — never navigates the router. */
export const A = ({ children, className, onClick, ...p }) => <a href="#!" onClick={(e) => { e.preventDefault(); onClick?.(e) }} className={className} {...p}>{children}</a>

/* ───────── Breadcrumb ───────── */
/** items: [{ label, icon, plain }], last one is the current page; plain: a group name with no page of its own, so not a link. */
export function Breadcrumb({ items, separator = 'chevron', collapse, label = 'Breadcrumb' }) {
  const shown = collapse && items.length > 3 ? [items[0], { label: '…', collapsed: items.slice(1, -2) }, ...items.slice(-2)] : items
  return (
    <nav aria-label={label}>
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
        {shown.map((it, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && (separator === 'slash' ? <span aria-hidden className="text-slate-300">/</span> : <ChevronRight size={14} className="text-slate-400" aria-hidden />)}
            {it.collapsed ? <Tooltip content={it.collapsed.map((c) => c.label).join(' / ')}><span tabIndex={0} role="img" aria-label={`Hidden items: ${it.collapsed.map((c) => c.label).join(' / ')}`} className="rounded"><MoreHorizontal size={16} aria-hidden /></span></Tooltip>
              : i === shown.length - 1 ? <span aria-current="page" className="font-medium text-slate-900">{it.icon && <it.icon size={14} className="mr-1 inline" />}{it.label}</span>
              : it.plain ? <span>{it.label}</span>
              : <A className="inline-flex min-h-6 items-center gap-1 rounded-md hover:text-slate-900 hover:underline">{it.icon && <it.icon size={14} />}{it.label}</A>}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/* ───────── Tabs ───────── */
export function Tabs({ tabs, value, defaultValue, onChange, variant = 'underline', className, children, label }) {
  const [v, setV] = useControlled(value, defaultValue ?? tabs[0].value, onChange)
  const uid = useId()
  const refs = useRef([])
  // When the tabs scroll sideways (phones), bring the selected one fully into sight without moving the page.
  const current = tabs.findIndex((t) => t.value === v)
  useEffect(() => {
    const tab = refs.current[current], box = tab?.parentElement
    if (!box) return
    const t = tab.getBoundingClientRect(), b = box.getBoundingClientRect()
    if (t.right > b.right) box.scrollLeft += t.right - b.right
    else if (t.left < b.left) box.scrollLeft -= b.left - t.left
  }, [current])
  const onKey = (e) => {
    const i = current
    const enabled = tabs.map((t, k) => (t.disabled ? -1 : k)).filter((k) => k >= 0)
    const pos = enabled.indexOf(i)
    let n
    if (e.key === 'ArrowRight') n = enabled[(pos + 1) % enabled.length]
    else if (e.key === 'ArrowLeft') n = enabled[(pos - 1 + enabled.length) % enabled.length]
    else if (e.key === 'Home') n = enabled[0]
    else if (e.key === 'End') n = enabled[enabled.length - 1]
    if (n !== undefined) { e.preventDefault(); setV(tabs[n].value); refs.current[n]?.focus() }
  }
  const list = {
    underline: 'border-b border-slate-200 gap-1',
    pills: 'rounded-lg bg-slate-100 p-1 gap-1 w-fit',
    boxed: 'gap-2',
  }[variant]
  return (
    <div className={className}>
      <div role="tablist" aria-label={label} onKeyDown={onKey} className={cn('scroll-none flex max-w-full overflow-x-auto overflow-y-hidden', list)}>
        {tabs.map((t, i) => {
          const on = v === t.value
          return (
            <button key={t.value} ref={(el) => (refs.current[i] = el)} role="tab" id={`${uid}-t-${t.value}`} aria-selected={on} aria-controls={children ? `${uid}-p-${t.value}` : undefined} tabIndex={on ? 0 : -1} disabled={t.disabled} onClick={() => setV(t.value)}
              className={cn('relative inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40',
                variant === 'underline' && (on ? 'text-brand-700' : 'text-slate-500 hover:text-slate-800'),
                variant === 'pills' && cn('h-8 rounded-md', on ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'),
                variant === 'boxed' && cn('rounded-md border', on ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'))}>
              {t.icon && <t.icon size={16} aria-hidden />}{t.label}
              {t.count !== undefined && <span className="rounded-full bg-slate-100 px-1.5 text-xs text-slate-600">{t.count}</span>}
              {variant === 'underline' && on && <motion.span layoutId={`${uid}-ul`} className="absolute inset-x-0 bottom-0 h-0.5 bg-brand-600" />}
            </button>
          )
        })}
      </div>
      {children && tabs.map((t) => (
        <div key={t.value} role="tabpanel" id={`${uid}-p-${t.value}`} aria-labelledby={`${uid}-t-${t.value}`} hidden={v !== t.value} tabIndex={0} className="pt-4 focus-visible:outline-2">
          {v === t.value && (typeof children === 'function' ? children(t.value) : null)}
        </div>
      ))}
    </div>
  )
}

/* ───────── Pagination ───────── */
export function Pagination({ page, pages, onChange, className, label = 'Pagination' }) {
  const range = useMemo(() => {
    const r = [], add = (x) => r.push(x)
    for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - page) <= 1) add(i); else if (r[r.length - 1] !== '…') add('…')
    return r
  }, [page, pages])
  return (
    <nav aria-label={label} className={cn('flex items-center gap-1', className)}>
      <Button variant="outline" size="sm" disabled={page === 1} onClick={() => onChange(page - 1)} leftIcon={ChevronLeft}><span className="hidden sm:inline">Previous</span><span className="sr-only sm:hidden">Previous</span></Button>
      {range.map((p, i) => p === '…' ? <span key={`gap-${i}`} className="px-1 text-slate-400" aria-hidden>…</span> : (
        <button key={p} type="button" aria-current={p === page ? 'page' : undefined} aria-label={`Page ${p}`} onClick={() => onChange(p)}
          className={cn('h-8 min-w-8 rounded-md px-2 text-sm font-medium transition-colors', p === page ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100')}>{p}</button>
      ))}
      <Button variant="outline" size="sm" disabled={page === pages} onClick={() => onChange(page + 1)} rightIcon={ChevronRight}><span className="hidden sm:inline">Next</span><span className="sr-only sm:hidden">Next</span></Button>
    </nav>
  )
}

/** Absolutely positioned panel anchored to its relative parent; flips/nudges to stay on screen. */
function FloatPanel({ children, className, bridge = 'mt-1.5', motionProps }) {
  const place = useAutoPlace(true)
  const Tag = motionProps ? motion.div : 'div'
  return (
    <Tag ref={place.ref} style={place.style} {...motionProps} className={cn('absolute left-0 z-40', place.flip ? 'bottom-full' : 'top-full', place.flip ? bridge.replace('mt-', 'mb-').replace('pt-', 'pb-') : bridge, className)}>
      {children}
    </Tag>
  )
}

/* ───────── Menubar ───────── */
export function Menubar({ menus }) {
  const [open, setOpen] = useState(null)
  const ref = useRef()
  useOutside(ref, () => setOpen(null), open !== null); useEscape(() => setOpen(null), open !== null)
  const onKey = (e) => {
    if (open === null) return
    if (e.key === 'ArrowRight' && !e.target.closest('[role=menu]')) setOpen((open + 1) % menus.length)
    if (e.key === 'ArrowLeft' && !e.target.closest('[role=menu]')) setOpen((open - 1 + menus.length) % menus.length)
  }
  return (
    <div ref={ref} role="menubar" onKeyDown={onKey} className="inline-flex gap-1 rounded-lg border border-slate-200 bg-white p-1 shadow-xs">
      {menus.map((m, i) => (
        <div key={m.label} className="relative">
          <button type="button" role="menuitem" aria-haspopup="menu" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} onMouseEnter={() => open !== null && setOpen(i)}
            className={cn('h-8 rounded-md px-3 text-sm font-medium text-slate-700 hover:bg-slate-100', open === i && 'bg-slate-100')}>{m.label}</button>
          {open === i && <FloatPanel><MenuItems items={m.items} onClose={() => setOpen(null)} /></FloatPanel>}
        </div>
      ))}
    </div>
  )
}

/* ───────── Navigation menu (desktop, with rich panels) ───────── */
export function NavigationMenu({ label = 'Main', items, wrap = false }) {
  const [open, setOpen] = useState(null)
  const ref = useRef()
  // Hover (or the mouse events a tap sends) already opened the panel, so the click that follows must not close it again.
  const byHover = useRef(false)
  const toggle = (i) => { if (open === i && byHover.current) { byHover.current = false; return } setOpen(open === i ? null : i) }
  useOutside(ref, () => setOpen(null), open !== null); useEscape(() => setOpen(null), open !== null)
  return (
    <nav ref={ref} aria-label={label} className="relative">
      <ul className={cn('flex items-center gap-1', wrap && 'flex-wrap')}>
        {items.map((it, i) => (
          <li key={it.label} className="relative" onMouseEnter={() => { if (it.panel) { byHover.current = true; setOpen(i) } }} onMouseLeave={() => setOpen(null)}>
            {it.panel ? (
              <button type="button" aria-expanded={open === i} onClick={() => toggle(i)} className={cn('inline-flex h-10 items-center gap-1 whitespace-nowrap rounded-md px-3 text-sm font-medium text-slate-700 hover:bg-slate-100', open === i && 'bg-slate-100')}>
                {it.label}<ChevronDown size={14} className={cn('transition-transform', open === i && 'rotate-180')} aria-hidden />
              </button>
            ) : <A className="inline-flex h-10 items-center rounded-md px-3 text-sm font-medium text-slate-700 hover:bg-slate-100">{it.label}</A>}
            <AnimatePresence>
              {open === i && it.panel && (
                <FloatPanel bridge="pt-2" motionProps={{ initial: { opacity: 0, y: -6 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0 }, transition: { duration: 0.14 } }}>
                  <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg">{it.panel}</div>
                </FloatPanel>
              )}
            </AnimatePresence>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/* ───────── Navbar ───────── */
export function Navbar({ logo, links, actions, sticky, className, activeLink, mobileFooter }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(activeLink ?? links[0]?.label)
  return (
    <header className={cn('@container z-30 border-b border-slate-200 bg-white/90 backdrop-blur', sticky && 'sticky top-0', className)}>
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          {logo}
          <nav aria-label="Primary" className="hidden items-center gap-1 @3xl:flex">
            {links.map((l) => <A key={l.label} onClick={() => setActive(l.label)} aria-current={active === l.label ? 'page' : undefined} className={cn('rounded-md px-3 py-2 text-sm font-medium transition-colors', active === l.label ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900')}>{l.label}</A>)}
          </nav>
        </div>
        <div className="hidden items-center gap-2 @3xl:flex">{actions}</div>
        <Button variant="ghost" size="icon" className="@3xl:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <MenuIcon size={20} />}</Button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden border-t border-slate-100 @3xl:hidden">
            <div className="container-page space-y-1 py-3">
              {links.map((l) => <A key={l.label} onClick={() => { setActive(l.label); setOpen(false) }} className="block rounded-md px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100">{l.label}</A>)}
              <div className="flex gap-2 pt-3">{mobileFooter ?? actions}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

/* ───────── Sidebar ───────── */
export function Sidebar({ brand, sections, footer, active, onSelect, collapsible = true, className, defaultCollapsed = false }) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed)
  const [cur, setCur] = useState(active ?? sections[0].items[0].label)
  useEffect(() => { if (active !== undefined) setCur(active) }, [active])
  const sel = (l) => { setCur(l); onSelect?.(l) }
  return (
    <aside aria-label="Sidebar" className={cn('flex shrink-0 flex-col border-r border-slate-200 bg-white transition-[width] duration-200', collapsed ? 'w-[4.5rem]' : 'w-64', className)}>
      <div className={cn('flex h-16 items-center border-b border-slate-100', collapsed ? 'px-3' : 'justify-between pl-4 pr-3')}>
        {!collapsed && brand}
        {/* same hover box as the nav items below it */}
        {collapsible && <Tooltip side="right" content={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} className={cn('ml-auto', collapsed && 'w-full')}><Button variant="ghost" size="icon" className={cn('text-slate-600 hover:text-slate-900', collapsed && 'w-full')} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)}>{collapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}</Button></Tooltip>}
      </div>
      <nav className="scroll-thin flex-1 space-y-5 overflow-y-auto p-3" aria-label="Sidebar navigation">
        {sections.map((s, si) => (
          <div key={si}>
            {s.title && !collapsed && <p className="mb-1.5 px-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{s.title}</p>}
            <ul className="space-y-0.5">
              {s.items.map((it) => {
                const on = cur === it.label
                return (
                  <li key={it.label}>
                    <Tooltip side="right" content={collapsed ? it.label : undefined} className="flex">
                    <A onClick={() => sel(it.label)} aria-current={on ? 'page' : undefined} aria-label={collapsed ? it.label : undefined}
                      className={cn('flex h-10 min-w-0 flex-1 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors', collapsed && 'justify-center px-0', on ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900')}>
                      {it.icon && <it.icon size={18} className="shrink-0" aria-hidden />}
                      {!collapsed && <span className="flex-1 truncate">{it.label}</span>}
                      {!collapsed && it.badge && <span className="rounded-full bg-brand-600 px-1.5 text-xs text-white">{it.badge}</span>}
                    </A>
                    </Tooltip>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>
      {footer && <div className={cn('border-t border-slate-100 p-3', collapsed && 'flex justify-center')}>{typeof footer === 'function' ? footer(collapsed) : footer}</div>}
    </aside>
  )
}

/* ───────── Command menu (⌘K palette) ───────── */
export function CommandMenu({ open, onClose, groups, placeholder = 'Type a command or search…' }) {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const inp = useRef()
  const flat = useMemo(() => groups.flatMap((g) => g.items.map((i) => ({ ...i, group: g.title }))).filter((i) => i.label.toLowerCase().includes(q.toLowerCase())), [groups, q])
  useEffect(() => { if (open) { setQ(''); setActive(0); setTimeout(() => inp.current?.focus(), 30) } }, [open])
  useEffect(() => setActive(0), [q])
  useEscape(onClose, open)
  const run = (it) => { it?.onSelect?.(); onClose() }
  const key = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, flat.length - 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
    if (e.key === 'Enter') { e.preventDefault(); run(flat[active]) }
  }
  const lid = useId()
  let idx = -1
  const client = useIsClient()
  if (!client) return null   // server render / hydration: no document.body yet
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[120] flex items-start justify-center p-4 pt-[12vh]">
          <motion.div className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div role="dialog" aria-modal="true" aria-label="Command menu" initial={{ opacity: 0, scale: 0.97, y: -8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.14 }} className="relative w-full max-w-xl overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="flex items-center gap-3 border-b border-slate-200 px-4">
              <Search size={18} className="text-slate-400" aria-hidden />
              <input ref={inp} role="combobox" aria-expanded aria-controls={lid} aria-activedescendant={flat[active] ? `${lid}-${active}` : undefined} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={key} placeholder={placeholder} className="h-14 flex-1 bg-transparent text-sm placeholder:text-slate-400 focus:outline-none" />
              <Kbd>Esc</Kbd>
            </div>
            <div id={lid} role="listbox" className="scroll-thin max-h-80 overflow-y-auto p-2">
              {flat.length === 0 && <p className="px-3 py-10 text-center text-sm text-slate-500">No results for “{q}”.</p>}
              {groups.map((g) => {
                const items = flat.filter((i) => i.group === g.title)
                if (!items.length) return null
                return (
                  <div key={g.title} role="group" aria-label={g.title} className="mb-1">
                    <p className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">{g.title}</p>
                    {items.map((it) => { idx++; const n = idx; return (
                      <div key={it.label} id={`${lid}-${n}`} role="option" aria-selected={n === active} onMouseEnter={() => setActive(n)} onClick={() => run(it)} className={cn('flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm', n === active ? 'bg-brand-50 text-brand-700' : 'text-slate-700')}>
                        {it.icon && <it.icon size={18} aria-hidden />}<span className="flex-1">{it.label}</span>{it.shortcut ? <Kbd>{it.shortcut}</Kbd> : n === active && <CornerDownLeft size={14} aria-hidden />}
                      </div>) })}
                  </div>
                )
              })}
            </div>
            <div className="flex items-center gap-4 border-t border-slate-100 bg-slate-50 px-4 py-2 text-xs text-slate-500"><span><Kbd>↑</Kbd> <Kbd>↓</Kbd> navigate</span><span><Kbd>↵</Kbd> select</span></div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>, document.body)
}

/* ───────── Resizable layout ───────── */
export function Resizable({ panels, direction = 'horizontal', className }) {
  const ref = useRef()
  const [sizes, setSizes] = useState(panels.map((p) => p.defaultSize ?? 100 / panels.length))
  const horiz = direction === 'horizontal'
  const drag = (i) => (e) => {
    e.preventDefault()
    const rect = ref.current.getBoundingClientRect()
    const total = horiz ? rect.width : rect.height
    const start = horiz ? e.clientX : e.clientY
    const base = [...sizes]
    const move = (ev) => {
      const d = (((horiz ? ev.clientX : ev.clientY) - start) / total) * 100
      const min = panels[i].min ?? 15, min2 = panels[i + 1].min ?? 15
      const a = Math.max(min, Math.min(base[i] + base[i + 1] - min2, base[i] + d))
      const n = [...base]; n[i] = a; n[i + 1] = base[i] + base[i + 1] - a; setSizes(n)
    }
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up) }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up)
  }
  const keyResize = (i) => (e) => {
    const k = horiz ? { ArrowLeft: -2, ArrowRight: 2 } : { ArrowUp: -2, ArrowDown: 2 }
    if (!(e.key in k)) return
    e.preventDefault()
    const min = panels[i].min ?? 15, min2 = panels[i + 1].min ?? 15
    const a = Math.max(min, Math.min(sizes[i] + sizes[i + 1] - min2, sizes[i] + k[e.key]))
    const n = [...sizes]; n[i] = a; n[i + 1] = sizes[i] + sizes[i + 1] - a; setSizes(n)
  }
  return (
    <div ref={ref} className={cn('flex overflow-hidden rounded-xl border border-slate-200 bg-white', horiz ? 'flex-row' : 'flex-col', className)}>
      {panels.map((p, i) => (
        <div key={i} className="contents">
          <div style={{ [horiz ? 'width' : 'height']: `${sizes[i]}%` }} className="min-h-0 min-w-0 overflow-auto">{p.content}</div>
          {i < panels.length - 1 && (
            <div role="separator" tabIndex={0} aria-orientation={horiz ? 'vertical' : 'horizontal'} aria-valuenow={Math.round(sizes[i])} aria-valuemin={panels[i].min ?? 15} aria-valuemax={100} aria-label="Resize panels" onPointerDown={drag(i)} onKeyDown={keyResize(i)}
              className={cn('group relative flex shrink-0 touch-none items-center justify-center bg-slate-200 hover:bg-brand-300 focus-visible:bg-brand-400', horiz ? 'w-px cursor-col-resize' : 'h-px cursor-row-resize')}>
              <span className={cn('absolute z-10 flex items-center justify-center rounded border border-slate-200 bg-white text-slate-400 group-hover:text-brand-600', horiz ? 'h-6 w-3.5' : 'h-3.5 w-6 rotate-90')}><GripVertical size={12} /></span>
              <span className={cn('absolute', horiz ? 'inset-y-0 -inset-x-1.5' : 'inset-x-0 -inset-y-1.5')} />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
