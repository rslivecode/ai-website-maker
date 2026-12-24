import { useState, useMemo, useRef, useEffect, useLayoutEffect, useCallback } from 'react'
import { ChevronRight, Folder, FolderOpen, File as FileIcon, Minus, Plus, Maximize } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { Avatar, Button } from './base.jsx'

/* ───────── TreeView ───────── */
const flatten = (nodes, open, depth = 0, parent = null, out = []) => {
  nodes.forEach((n) => { out.push({ n, depth, parent }); if (n.children?.length && open.has(n.id)) flatten(n.children, open, depth + 1, n.id, out) })
  return out
}
const allIds = (nodes, out = []) => { nodes.forEach((n) => { if (n.children?.length) { out.push(n.id); allIds(n.children, out) } }); return out }

/** Accessible tree (WAI-ARIA tree pattern): arrows, Home/End, * to expand all siblings, type-ahead not included. */
export function TreeView({ data, defaultExpanded = [], selected, defaultSelected = null, onSelect, label = 'Tree', icons = true, className }) {
  const [open, setOpen] = useState(() => new Set(defaultExpanded))
  const [sel, setSel] = useState(defaultSelected)
  const cur = selected !== undefined ? selected : sel
  const [focusId, setFocusId] = useState(data[0]?.id)
  const refs = useRef({})
  const rows = useMemo(() => flatten(data, open), [data, open])
  const focusRow = (id) => { setFocusId(id); requestAnimationFrame(() => refs.current[id]?.focus()) }
  const toggle = (id, v) => setOpen((s) => { const x = new Set(s); (v ?? !x.has(id)) ? x.add(id) : x.delete(id); return x })
  const choose = (n) => { setSel(n.id); onSelect?.(n) }
  const onKey = (e, i) => {
    const { n, parent } = rows[i]; const has = !!n.children?.length
    const go = (j) => { if (rows[j]) { e.preventDefault(); focusRow(rows[j].n.id) } }
    if (e.key === 'ArrowDown') go(i + 1)
    else if (e.key === 'ArrowUp') go(i - 1)
    else if (e.key === 'Home') go(0)
    else if (e.key === 'End') go(rows.length - 1)
    else if (e.key === 'ArrowRight') { e.preventDefault(); if (has && !open.has(n.id)) toggle(n.id, true); else if (has) go(i + 1) }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); if (has && open.has(n.id)) toggle(n.id, false); else if (parent) focusRow(parent) }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(n); if (has) toggle(n.id) }
    else if (e.key === '*') { e.preventDefault(); setOpen((s) => new Set([...s, ...allIds(rows.filter((r) => r.parent === parent).map((r) => r.n))])) }
  }
  return (
    <ul role="tree" aria-label={label} className={cn('text-sm', className)}>
      {rows.map(({ n, depth }, i) => {
        const has = !!n.children?.length; const isOpen = open.has(n.id); const active = cur === n.id
        const Icon = n.icon || (has ? (isOpen ? FolderOpen : Folder) : FileIcon)
        return (
          <li key={n.id} role="none">
            <div ref={(el) => (refs.current[n.id] = el)} role="treeitem" tabIndex={focusId === n.id ? 0 : -1} aria-level={depth + 1} aria-expanded={has ? isOpen : undefined} aria-selected={active}
              onKeyDown={(e) => onKey(e, i)} onFocus={() => setFocusId(n.id)} onClick={() => { choose(n); if (has) toggle(n.id) }}
              className={cn('flex h-8 cursor-pointer items-center gap-1.5 rounded-md pr-2 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600', active ? 'bg-brand-50 text-brand-700' : 'text-slate-700 hover:bg-slate-100')} style={{ paddingLeft: depth * 16 + 6 }}>
              <span className="flex h-5 w-5 shrink-0 items-center justify-center">{has && <ChevronRight size={14} aria-hidden className={cn('transition-transform', isOpen && 'rotate-90')} />}</span>
              {icons && <Icon size={16} aria-hidden className={cn('shrink-0', has ? 'text-warning-600' : 'text-slate-500')} />}
              <span className="min-w-0 flex-1 truncate">{n.label}</span>
              {n.meta && <span className="text-xs text-slate-500">{n.meta}</span>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

/* ───────── OrgChart ───────── */
function Card({ n, onSelect, active }) {
  return (
    <button type="button" onClick={() => onSelect?.(n)} aria-pressed={active}
      className={cn('w-32 rounded-xl border bg-white px-1 pb-5 pt-3 text-center shadow-xs transition hover:shadow-md focus-visible:outline-2 focus-visible:outline-brand-600', active ? 'border-brand-600 ring-2 ring-brand-200' : 'border-slate-200')}>
      <Avatar name={n.name} size="md" className="mx-auto" />
      <p className="mt-2 truncate text-sm font-semibold text-slate-900">{n.name}</p>
      <p className="truncate text-xs text-slate-500">{n.role}</p>
    </button>
  )
}
function Branch({ n, onSelect, selected, collapsed, toggle }) {
  const kids = n.children || []; const closed = collapsed.has(n.id)
  return (
    <li className="org-li">
      <div className="relative inline-flex flex-col items-center">
        <Card n={n} onSelect={onSelect} active={selected === n.id} />
        {kids.length > 0 && (
          <button type="button" aria-expanded={!closed} aria-label={`${closed ? 'Expand' : 'Collapse'} ${n.name}'s team (${kids.length})`} onClick={() => toggle(n.id)}
            className="absolute -bottom-4 z-10 flex h-8 min-w-8 items-center justify-center rounded-full border border-slate-300 bg-white px-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100">{closed ? kids.length : <Minus size={12} />}</button>
        )}
      </div>
      {kids.length > 0 && !closed && <ul className="org-ul">{kids.map((k) => <Branch key={k.id} n={k} onSelect={onSelect} selected={selected} collapsed={collapsed} toggle={toggle} />)}</ul>}
    </li>
  )
}
/** Pure-CSS org chart with collapsible branches and zoom; opens zoomed out just enough to fit its container (not below 80%). `data` is a single root node {id,name,role,children}. */
export function OrgChart({ data, onSelect, className }) {
  const [collapsed, setCollapsed] = useState(new Set())
  const [selected, setSelected] = useState(null)
  const [zoom, setZoom] = useState(1)
  const scroller = useRef()
  const chart = useRef(); const fitted = useRef(1)
  const fit = useCallback(() => {
    const el = scroller.current, c = chart.current
    if (!el || !c) return
    const natural = c.firstElementChild.scrollWidth / (parseFloat(c.style.zoom) || 1)
    fitted.current = Math.max(0.8, Math.min(1, Math.floor(((el.clientWidth - 48) / natural) * 100) / 100))
    setZoom(fitted.current)
  }, [])
  useLayoutEffect(fit, [fit])
  useEffect(() => { const el = scroller.current; if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2 }, [zoom])
  const toggle = (id) => setCollapsed((s) => { const x = new Set(s); x.has(id) ? x.delete(id) : x.add(id); return x })
  return (
    <div className={cn('relative rounded-xl border border-slate-200 bg-white', className)}>
      <div className="absolute right-3 top-3 z-20 flex gap-1" role="group" aria-label="Zoom">
        <Button size="icon-sm" variant="outline" aria-label="Zoom out" disabled={zoom <= 0.5} onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.1).toFixed(2)))}><Minus size={14} /></Button>
        <Button size="icon-sm" variant="outline" aria-label="Fit to width" onClick={fit}><Maximize size={14} /></Button>
        <Button size="icon-sm" variant="outline" aria-label="Zoom in" disabled={zoom >= 1.5} onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.1).toFixed(2)))}><Plus size={14} /></Button>
      </div>
      <div ref={scroller} tabIndex={0} role="region" aria-label="Organization chart" className="scroll-thin overflow-auto p-6 pt-16">
        <div ref={chart} className="org mx-auto w-max min-w-full" style={{ zoom }}>
          <ul className="org-ul org-root"><Branch n={data} onSelect={(n) => { setSelected(n.id); onSelect?.(n) }} selected={selected} collapsed={collapsed} toggle={toggle} /></ul>
        </div>
      </div>
    </div>
  )
}
