import { useState, useRef, useEffect, useCallback } from 'react'
import { Reorder, useDragControls } from 'framer-motion'
import { GripVertical, Plus, X, Calendar as CalIcon } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { Avatar, Badge } from './base.jsx'

/* ───────── Sortable list ───────── */
function SortRow({ item, index, total, move, render, announce }) {
  const controls = useDragControls()
  const onKey = (e) => {
    if (e.key === 'ArrowUp' && index > 0) { e.preventDefault(); move(index, index - 1) }
    if (e.key === 'ArrowDown' && index < total - 1) { e.preventDefault(); move(index, index + 1) }
  }
  return (
    <Reorder.Item value={item} dragListener={false} dragControls={controls} whileDrag={{ scale: 1.02, boxShadow: '0 12px 24px -6px rgb(15 23 42 / 0.25)', zIndex: 20 }}
      className="relative flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5 shadow-xs">
      <button type="button" aria-label={`Reorder ${item.label}. Position ${index + 1} of ${total}. Use arrow keys to move.`} onKeyDown={onKey} onPointerDown={(e) => controls.start(e)}
        className="flex h-8 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded text-slate-400 hover:text-slate-700 active:cursor-grabbing"><GripVertical size={16} aria-hidden /></button>
      <div className="min-w-0 flex-1">{render ? render(item, index) : <p className="truncate text-sm font-medium">{item.label}</p>}</div>
      <span className="text-xs tabular-nums text-slate-400" aria-hidden>{index + 1}</span>
    </Reorder.Item>
  )
}
/** Drag-to-reorder list (mouse, touch and keyboard). items: [{ id, label, ... }] */
export function SortableList({ items, onChange, render, className }) {
  const [msg, setMsg] = useState('')
  const move = (from, to) => {
    const next = [...items]; const [it] = next.splice(from, 1); next.splice(to, 0, it)
    onChange(next); setMsg(`${it.label} moved to position ${to + 1} of ${items.length}`)
  }
  return (
    <div className={className}>
      <Reorder.Group axis="y" values={items} onReorder={onChange} className="space-y-2">
        {items.map((it, i) => <SortRow key={it.id} item={it} index={i} total={items.length} move={move} render={render} />)}
      </Reorder.Group>
      <p className="sr-only" aria-live="assertive">{msg}</p>
    </div>
  )
}

/* ───────── Kanban board ───────── */
const toneBar = { neutral: 'bg-slate-400', brand: 'bg-brand-600', warning: 'bg-warning-600', success: 'bg-success-600', danger: 'bg-danger-600' }
const tagVariant = { Design: 'brand', Bug: 'danger', Feature: 'success', Docs: 'warning', Research: 'neutral' }

function Card({ card, colId, drag, onGrab, onKeyMove, onRemove, ghost }) {
  const dragging = drag?.id === card.id
  return (
    <div data-card={card.id} tabIndex={0} role="group" aria-label={`${card.title}. Press Alt plus arrow keys to move.`} onKeyDown={(e) => onKeyMove(e, card, colId)}
      className={cn('group relative rounded-lg border border-slate-200 bg-white p-3 text-left shadow-xs transition-shadow focus-visible:outline-2', dragging && !ghost && 'opacity-30', ghost && 'pointer-events-none w-72 rotate-2 shadow-xl ring-2 ring-brand-600')}>
      <div className="flex items-start gap-2">
        <button type="button" aria-label={`Drag ${card.title}`} onPointerDown={(e) => onGrab(e, card, colId)} className="-ml-1 flex h-6 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded text-slate-300 hover:text-slate-600 active:cursor-grabbing"><GripVertical size={14} aria-hidden /></button>
        <p className="min-w-0 flex-1 py-[1px] text-sm font-medium leading-snug text-slate-900">{card.title}</p>
        {onRemove && <button type="button" aria-label={`Delete ${card.title}`} onClick={() => onRemove(card.id)} className="-mr-1 flex h-6 w-6 items-center justify-center rounded text-slate-400 opacity-0 hover:text-danger-600 focus:opacity-100 group-hover:opacity-100"><X size={14} aria-hidden /></button>}
      </div>
      <div className="mt-2.5 flex items-center justify-between gap-2 pl-5">
        <div className="flex items-center gap-2">{card.tag && <Badge variant={tagVariant[card.tag] || 'neutral'}>{card.tag}</Badge>}{card.due && <span className="inline-flex items-center gap-1 text-xs text-slate-500"><CalIcon size={12} aria-hidden />{card.due}</span>}</div>
        {card.assignee && <Avatar name={card.assignee} size="xs" />}
      </div>
    </div>
  )
}

/** Trello-style board. Drag with the grip (mouse/touch) or focus a card and use Alt+Arrow keys. */
export function KanbanBoard({ columns, onChange, className }) {
  const [drag, setDrag] = useState(null) // { id, x, y, offX, offY }
  const [msg, setMsg] = useState('')
  const colsRef = useRef(columns); colsRef.current = columns
  const dragRef = useRef(null)

  const relocate = useCallback((cardId, toCol, toIndex) => {
    const cols = colsRef.current
    let card; const stripped = cols.map((c) => ({ ...c, cards: c.cards.filter((k) => { if (k.id === cardId) { card = k; return false } return true }) }))
    const target = stripped.find((c) => c.id === toCol)
    const idx = Math.max(0, Math.min(toIndex, target.cards.length))
    target.cards.splice(idx, 0, card)
    const same = cols.every((c, i) => c.cards.length === stripped[i].cards.length && c.cards.every((k, j) => k.id === stripped[i].cards[j].id))
    if (!same) onChange(stripped)
    return { card, target, idx }
  }, [onChange])

  const onGrab = (e, card, colId) => {
    e.preventDefault()
    const el = e.currentTarget.closest('[data-card]'); const r = el.getBoundingClientRect()
    const d = { id: card.id, card, colId, x: e.clientX, y: e.clientY, offX: e.clientX - r.left, offY: e.clientY - r.top }
    dragRef.current = d; setDrag(d)
  }
  useEffect(() => {
    if (!drag) return
    const move = (e) => {
      const d = { ...dragRef.current, x: e.clientX, y: e.clientY }; dragRef.current = d; setDrag(d)
      const colEl = document.elementsFromPoint(e.clientX, e.clientY).find((n) => n.dataset?.col)
      if (!colEl) return
      const cards = [...colEl.querySelectorAll('[data-card]')].filter((n) => n.dataset.card !== d.id)
      let idx = cards.findIndex((n) => { const r = n.getBoundingClientRect(); return e.clientY < r.top + r.height / 2 })
      if (idx === -1) idx = cards.length
      relocate(d.id, colEl.dataset.col, idx)
    }
    const up = () => {
      const col = colsRef.current.find((c) => c.cards.some((k) => k.id === dragRef.current.id))
      setMsg(`${dragRef.current.card.title} dropped in ${col?.title}`); dragRef.current = null; setDrag(null)
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
    document.body.style.cursor = 'grabbing'
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); document.body.style.cursor = '' }
  }, [!!drag, relocate]) // eslint-disable-line react-hooks/exhaustive-deps

  const onKeyMove = (e, card, colId) => {
    if (!e.altKey) return
    const ci = columns.findIndex((c) => c.id === colId); const col = columns[ci]; const i = col.cards.findIndex((k) => k.id === card.id)
    let to = null
    if (e.key === 'ArrowRight' && ci < columns.length - 1) to = [columns[ci + 1].id, Math.min(i, columns[ci + 1].cards.length)]
    if (e.key === 'ArrowLeft' && ci > 0) to = [columns[ci - 1].id, Math.min(i, columns[ci - 1].cards.length)]
    if (e.key === 'ArrowUp' && i > 0) to = [colId, i - 1]
    if (e.key === 'ArrowDown' && i < col.cards.length - 1) to = [colId, i + 1]
    if (!to) return
    e.preventDefault()
    const el = e.currentTarget.closest('[data-board]'); const { target, idx } = relocate(card.id, ...to)
    setMsg(`${card.title} moved to ${target.title}, position ${idx + 1}`)
    requestAnimationFrame(() => el?.querySelector(`[data-card="${card.id}"]`)?.focus())
  }
  const add = (colId, title) => onChange(columns.map((c) => c.id === colId ? { ...c, cards: [...c.cards, { id: 'k' + Math.random().toString(36).slice(2, 8), title }] } : c))
  const remove = (id) => onChange(columns.map((c) => ({ ...c, cards: c.cards.filter((k) => k.id !== id) })))

  return (
    <div data-board className={cn('flex gap-4 overflow-x-auto pb-2', className)}>
      {columns.map((c) => (
        <section key={c.id} data-col={c.id} aria-label={`${c.title}, ${c.cards.length} cards`} className="flex max-h-[34rem] w-72 shrink-0 flex-col rounded-xl bg-slate-100 p-2">
          <header className="flex items-center gap-2 px-2 py-1.5"><span className={cn('h-2 w-2 rounded-full', toneBar[c.tone || 'neutral'])} aria-hidden /><h3 className="text-sm font-semibold">{c.title}</h3><span className="ml-auto rounded-full bg-white px-2 text-xs font-medium text-slate-600">{c.cards.length}</span></header>
          <div className="scroll-thin flex min-h-16 flex-1 flex-col gap-2 overflow-y-auto p-1">
            {c.cards.map((k) => <Card key={k.id} card={k} colId={c.id} drag={drag} onGrab={onGrab} onKeyMove={onKeyMove} onRemove={remove} />)}
            {c.cards.length === 0 && <p className="rounded-lg border border-dashed border-slate-300 py-6 text-center text-xs text-slate-500">Drop cards here</p>}
          </div>
          <AddCard onAdd={(t) => add(c.id, t)} />
        </section>
      ))}
      {drag && <div className="pointer-events-none fixed z-[200]" style={{ left: drag.x - drag.offX, top: drag.y - drag.offY }}><Card card={drag.card} ghost /></div>}
      <p className="sr-only" aria-live="assertive">{msg}</p>
    </div>
  )
}
function AddCard({ onAdd }) {
  const [open, setOpen] = useState(false); const [t, setT] = useState('')
  const submit = (e) => { e.preventDefault(); if (t.trim()) { onAdd(t.trim()); setT('') } }
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="mt-1 flex h-9 items-center gap-2 rounded-md px-3 text-sm text-slate-600 hover:bg-slate-200/70"><Plus size={16} aria-hidden />Add card</button>
  return (
    <form onSubmit={submit} className="mt-1 space-y-2 p-1">
      <input autoFocus value={t} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)} aria-label="Card title" placeholder="Card title…" className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-200" />
      <div className="flex gap-2"><button type="submit" className="h-8 rounded-md bg-brand-600 px-3 text-sm font-medium text-white hover:bg-brand-700">Add</button><button type="button" onClick={() => setOpen(false)} className="h-8 rounded-md px-3 text-sm text-slate-600 hover:bg-slate-200/70">Cancel</button></div>
    </form>
  )
}
