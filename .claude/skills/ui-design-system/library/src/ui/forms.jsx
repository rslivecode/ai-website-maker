import { useState, useRef, useId, useEffect, useLayoutEffect, useMemo, Children, cloneElement } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, ChevronLeft, ChevronRight, ChevronsUpDown, Calendar as CalIcon, UploadCloud, File as FileIcon, X, Search, Minus, AlertCircle, CheckCircle2 } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { useControlled, useOutside, useEscape, useAutoPlace, useIsClient, radioKeys, radioTabIndex } from '../lib/hooks.js'
import { Button, Spinner } from './base.jsx'
import { LOCALE } from '../lib/format.js'
import { weeksOf, dayLabel, startOfDay } from '../lib/date.js'

/* ───────── Label + Field ───────── */
export function Label({ htmlFor, required, children, className }) {
  return <label htmlFor={htmlFor} className={cn('text-sm font-medium leading-none text-slate-800', className)}>{children}{required && <span className="ml-0.5 text-danger-600" aria-hidden>*</span>}</label>
}

/** Field wires label, hint & error to the control via ids. */
export function Field({ label, hint, error, success, required, children, className, htmlFor }) {
  const gen = useId()
  const id = htmlFor || gen
  const describedBy = [hint && !error && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ') || undefined
  const child = Children.only(children)
  const ctl = cloneElement(child, { id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined, required: required || undefined, invalid: error ? true : undefined, valid: success ? true : undefined })
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && <Label htmlFor={id} required={required}>{label}</Label>}
      {ctl}
      {hint && !error && <p id={`${id}-hint`} className="text-sm text-slate-500">{hint}</p>}
      {error && <p id={`${id}-err`} role="alert" className="flex items-center gap-1.5 text-sm text-danger-600"><AlertCircle size={14} aria-hidden />{error}</p>}
      {success && !error && <p className="flex items-center gap-1.5 text-sm text-success-600"><CheckCircle2 size={14} aria-hidden />{success}</p>}
    </div>
  )
}

const ctlBase = 'w-full rounded-md border bg-white text-sm text-slate-900 shadow-xs transition-colors placeholder:text-slate-400 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-0'
const ctlState = (invalid, valid) => invalid ? 'border-danger-600 focus-visible:ring-red-200' : valid ? 'border-success-600 focus-visible:ring-emerald-200' : 'border-slate-300 hover:border-slate-400 focus-visible:border-brand-600 focus-visible:ring-brand-200'

export function Input({ invalid, valid, className, ...p }) {
  return <input className={cn(ctlBase, ctlState(invalid, valid), 'h-10 px-3', className)} {...p} />
}
export function Textarea({ invalid, valid, className, rows = 4, maxLength, value, onChange, ...p }) {
  return (
    <div className="relative">
      <textarea rows={rows} maxLength={maxLength} value={value} onChange={onChange} className={cn(ctlBase, ctlState(invalid, valid), 'min-h-20 resize-y px-3 py-2.5', className)} {...p} />
      {maxLength && value !== undefined && <span className="pointer-events-none absolute bottom-2 right-3 text-xs text-slate-500">{value.length}/{maxLength}</span>}
    </div>
  )
}
export function InputGroup({ left, right, leftAddon, rightAddon, invalid, valid, className, children, ...p }) {
  return (
    <div className={cn('flex h-10 w-full items-stretch rounded-md border bg-white shadow-xs transition-colors focus-within:ring-2', invalid ? 'border-danger-600 focus-within:ring-red-200' : valid ? 'border-success-600 focus-within:ring-emerald-200' : 'border-slate-300 focus-within:border-brand-600 focus-within:ring-brand-200', className)}>
      {leftAddon && <span className="flex items-center rounded-l-md border-r border-slate-300 bg-slate-50 px-3 text-sm text-slate-500">{leftAddon}</span>}
      {left && <span className="flex items-center pl-3 text-slate-400">{left}</span>}
      <input className="min-w-0 flex-1 bg-transparent px-3 text-sm placeholder:text-slate-400 focus:outline-none disabled:cursor-not-allowed" {...p} />
      {children}
      {right && <span className="flex items-center pr-3 text-slate-400">{right}</span>}
      {rightAddon && <span className="flex items-center rounded-r-md border-l border-slate-300 bg-slate-50 px-3 text-sm text-slate-500">{rightAddon}</span>}
    </div>
  )
}

/* ───────── Checkbox ───────── */
export function Checkbox({ checked, defaultChecked, onChange, indeterminate, label, description, disabled, id, className, "aria-label": ariaLabel }) {
  const [v, setV] = useControlled(checked, defaultChecked ?? false, onChange)
  const gen = useId(); const cid = id || gen
  return (
    <div className={cn('flex gap-3', description ? 'items-start' : 'items-center', className)}>
      <button type="button" role="checkbox" aria-label={ariaLabel} id={cid} aria-checked={indeterminate ? 'mixed' : v} disabled={disabled} onClick={() => setV(!v)}
        className={cn('relative after:absolute after:-inset-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors disabled:cursor-not-allowed disabled:opacity-50', description && 'mt-0.5', v || indeterminate ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 bg-white hover:border-slate-400')}>
        {indeterminate ? <Minus size={14} strokeWidth={3} /> : v && <Check size={14} strokeWidth={3} />}
      </button>
      {(label || description) && <label htmlFor={cid} className={cn('cursor-pointer text-sm', disabled && 'opacity-50')}><span className="font-medium text-slate-800">{label}</span>{description && <span className="block text-slate-500">{description}</span>}</label>}
    </div>
  )
}

/* ───────── Radio group ───────── */
export function RadioGroup({ options, value, defaultValue, onChange, name, label, orientation = 'vertical', cards }) {
  const [v, setV] = useControlled(value, defaultValue ?? options[0]?.value, onChange)
  const ref = useRef()
  const onKey = (e) => {
    const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }
    if (!(e.key in keys)) return
    e.preventDefault()
    const enabled = options.filter((o) => !o.disabled)
    const i = enabled.findIndex((o) => o.value === v)
    const next = enabled[(i + keys[e.key] + enabled.length) % enabled.length]
    setV(next.value)
    ref.current.querySelector(`[data-v="${next.value}"]`)?.focus()
  }
  return (
    <div role="radiogroup" aria-label={label} ref={ref} onKeyDown={onKey} className={cn('flex gap-3', orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap')}>
      {options.map((o, i) => {
        const on = v === o.value
        return (
          <button key={o.value} type="button" role="radio" data-v={o.value} aria-checked={on} tabIndex={radioTabIndex(i, options.findIndex((x) => x.value === v), options.findIndex((x) => !x.disabled))} disabled={o.disabled} onClick={() => setV(o.value)} name={name}
            className={cn('flex gap-3 text-left text-sm disabled:cursor-not-allowed disabled:opacity-50', o.description ? 'items-start' : 'items-center', cards && cn('rounded-lg border p-4 transition-colors', on ? 'border-brand-600 bg-brand-50/60 ring-1 ring-brand-600' : 'border-slate-200 bg-white hover:bg-slate-50'))}>
            <span className={cn(o.description && 'mt-0.5', 'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors', on ? 'border-brand-600' : 'border-slate-300 bg-white')}>
              {on && <motion.span layoutId={cards ? undefined : undefined} initial={{ scale: 0 }} animate={{ scale: 1 }} className="h-2.5 w-2.5 rounded-full bg-brand-600" />}
            </span>
            <span><span className="font-medium text-slate-800">{o.label}</span>{o.description && <span className="block text-slate-500">{o.description}</span>}</span>
          </button>
        )
      })}
    </div>
  )
}

/* ───────── Switch ───────── */
export function Switch({ checked, defaultChecked, onChange, label, description, disabled, id, "aria-label": ariaLabel }) {
  const [v, setV] = useControlled(checked, defaultChecked ?? false, onChange)
  const gen = useId(); const sid = id || gen
  return (
    <div className="flex items-center justify-between gap-4">
      {(label || description) && <label htmlFor={sid} className="cursor-pointer text-sm"><span className="font-medium text-slate-800">{label}</span>{description && <span className="block text-slate-500">{description}</span>}</label>}
      <button type="button" role="switch" aria-label={ariaLabel} id={sid} aria-checked={v} disabled={disabled} onClick={() => setV(!v)}
        className={cn('relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50', v ? 'bg-brand-600' : 'bg-slate-300')}>
        <motion.span layout transition={{ type: 'spring', stiffness: 500, damping: 32 }} className={cn('h-5 w-5 rounded-full bg-white shadow-sm', v ? 'ml-[22px]' : 'ml-0.5')} />
      </button>
    </div>
  )
}

/* ───────── Toggle & ToggleGroup ───────── */
export function Toggle({ pressed, defaultPressed, onChange, children, icon: Icon, label, disabled, variant = 'ghost', size = 'md' }) {
  const [v, setV] = useControlled(pressed, defaultPressed ?? false, onChange)
  return (
    <button type="button" aria-pressed={v} aria-label={label} disabled={disabled} onClick={() => setV(!v)}
      className={cn('inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50', size === 'sm' ? 'h-8 min-w-8 px-2' : 'h-10 min-w-10 px-3',
        v ? 'bg-brand-100 text-brand-700' : variant === 'outline' ? 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50' : 'text-slate-700 hover:bg-slate-100')}>
      {Icon && <Icon size={16} aria-hidden />}{children}
    </button>
  )
}
export function ToggleGroup({ items, type = 'single', value, defaultValue, onChange, label, size = 'md' }) {
  const [v, setV] = useControlled(value, defaultValue ?? (type === 'single' ? null : []), onChange)
  const isOn = (x) => (type === 'single' ? v === x : v.includes(x))
  const toggle = (x) => setV(type === 'single' ? (v === x ? null : x) : isOn(x) ? v.filter((y) => y !== x) : [...v, x])
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 shadow-xs">
      {items.map((it) => (
        <button key={it.value} type="button" aria-pressed={isOn(it.value)} aria-label={it.text && it.label ? `${it.text}, ${it.label}` : it.label} onClick={() => toggle(it.value)}
          className={cn('inline-flex items-center justify-center gap-1.5 rounded-[9px] text-sm font-medium transition-colors', size === 'sm' ? 'h-7 min-w-7 px-2' : 'h-9 min-w-9 px-3', isOn(it.value) ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100')}>
          {it.icon && <it.icon size={16} aria-hidden />}{it.text}
        </button>
      ))}
    </div>
  )
}

/* ───────── Slider ───────── */
export function Slider({ min = 0, max = 100, step = 1, value, defaultValue = 50, onChange, label, format = (x) => x, disabled }) {
  const [v, setV] = useControlled(value, defaultValue, onChange)
  const pct = ((v - min) / (max - min)) * 100
  const id = useId()
  return (
    <div>
      <div className="mb-2 flex justify-between text-sm"><label htmlFor={id} className="font-medium text-slate-800">{label}</label><output className="text-slate-500">{format(v)}</output></div>
      <input id={id} type="range" className="slider w-full disabled:opacity-50" min={min} max={max} step={step} value={v} disabled={disabled} onChange={(e) => setV(+e.target.value)}
        style={{ background: `linear-gradient(to right, var(--color-brand-600) ${pct}%, var(--color-slate-200) ${pct}%)` }} />
    </div>
  )
}

/* ───────── DropSelect ───────── */
/** Select with the API of a plain <select>: options may be strings, onChange receives `{ target: { value } }`. */
export function DropSelect({ options, onChange, value, defaultValue, ...p }) {
  const opts = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : { value: String(o.value ?? o), label: o.label ?? o.value, disabled: o.disabled }))
  return <Select options={opts} value={value === undefined ? undefined : String(value)} defaultValue={defaultValue} onChange={(val) => onChange?.({ target: { value: val } })} {...p} />
}

/* ───────── Listbox popup used by Select and Combobox ───────── */
function useListNav(count, onPick, open, setOpen) {
  const [active, setActive] = useState(0)
  const onKey = (e) => {
    if (!open && ['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') { e.preventDefault(); setOpen(true); return } }
    if (!open) return
    // Escape closes only the list, not a dialog around it.
    if (e.key === 'Escape') { e.stopPropagation(); setOpen(false) }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, count - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0) }
    else if (e.key === 'End') { e.preventDefault(); setActive(count - 1) }
    else if (e.key === 'Enter' || (e.key === ' ' && e.target.tagName !== 'INPUT')) { e.preventDefault(); onPick(active) }
    else if (e.key === 'Tab') setOpen(false)
  }
  return [active, setActive, onKey]
}
function Listbox({ id, options, active, setActive, value, onPick, empty = 'No results found.', multi }) {
  const ref = useRef(); const hovered = useRef(false)
  // Keep the active option visible in a long list (on open and with the arrow keys, not while hovering).
  useLayoutEffect(() => {
    if (hovered.current) { hovered.current = false; return }
    const ul = ref.current, li = ul?.querySelectorAll('[role="option"]')[active]
    if (!li) return
    const u = ul.getBoundingClientRect(), r = li.getBoundingClientRect()
    if (r.top < u.top) ul.scrollTop -= u.top - r.top + 4
    else if (r.bottom > u.bottom) ul.scrollTop += r.bottom - u.bottom + 4
  }, [active])
  return (
    <ul ref={ref} id={id} role="listbox" aria-multiselectable={multi || undefined} className="scroll-thin max-h-60 overflow-auto p-1">
      {options.length === 0 && <li className="px-3 py-6 text-center text-sm text-slate-500">{empty}</li>}
      {options.map((o, i) => {
        const sel = multi ? value.includes(o.value) : value === o.value
        return (
          <li key={o.value} id={`${id}-${i}`} role="option" aria-selected={sel} aria-disabled={o.disabled || undefined} onMouseEnter={() => { if (i !== active) { hovered.current = true; setActive(i) } }} onMouseDown={(e) => { e.preventDefault(); !o.disabled && onPick(i) }}
            className={cn('flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-sm', i === active && 'bg-slate-100', o.disabled && 'cursor-not-allowed opacity-40', sel && 'font-medium text-brand-700')}>
            <Check size={14} className={cn('shrink-0', sel ? 'opacity-100' : 'opacity-0')} aria-hidden />
            <span className="flex-1 truncate">{o.label}</span>
            {o.hint && <span className="text-xs text-slate-500">{o.hint}</span>}
          </li>
        )
      })}
    </ul>
  )
}
const popCls = 'right-0 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg'
const popAnim = { initial: { opacity: 0, y: -4 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -4 }, transition: { duration: 0.12 } }
/** Dropdown surface that flips above its trigger / nudges sideways when it would leave the viewport. */
function Pop({ className, children, ...p }) {
  const place = useAutoPlace(true)
  return <motion.div ref={place.ref} style={place.style} {...popAnim} {...p} className={cn('absolute left-0 z-40', place.flip ? 'bottom-full mb-1.5' : 'top-full mt-1.5', className)}>{children}</motion.div>
}

/** Custom listbox select. For a compact trigger: `chevron={false}` hides the icon, `menuWidth` (px) lets the list be wider than the trigger. */
export function Select({ options, value, defaultValue, onChange, placeholder = 'Select an option', invalid, valid, disabled, id, required, className, chevron = true, menuWidth = 0, ...aria }) {
  const [v, setV] = useControlled(value, defaultValue ?? '', onChange)
  const [open, setOpen] = useState(false)
  const [rect, setRect] = useState(null)
  const ref = useRef(); const popRef = useRef(); const lid = useId(); const client = useIsClient()
  // The list is portalled: a mousedown on it (its scrollbar, a disabled option) is not "outside".
  useOutside([ref, popRef], () => setOpen(false), open); useEscape(() => setOpen(false), open)
  const pick = (i) => { const o = options[i]; if (o && !o.disabled) { setV(o.value); setOpen(false) } }
  const [active, setActive, onKey] = useListNav(options.length, pick, open, setOpen)
  useEffect(() => { if (open) setActive(Math.max(0, options.findIndex((o) => o.value === v))) }, [open]) // eslint-disable-line
  // The list is portalled to <body> and positioned against the trigger, so scrolling/overflow-hidden parents (dialogs, tables, cards) never clip it.
  useLayoutEffect(() => {
    if (!open) { setRect(null); return }
    const upd = () => setRect(ref.current?.getBoundingClientRect() ?? null)
    upd()
    window.addEventListener('resize', upd); window.addEventListener('scroll', upd, true)
    return () => { window.removeEventListener('resize', upd); window.removeEventListener('scroll', upd, true) }
  }, [open])
  const cur = options.find((o) => o.value === v)
  const listH = Math.min(options.length * 36 + 10, 250)
  let pop
  if (rect) {
    const below = window.innerHeight - rect.bottom, flip = below < listH + 12 && rect.top > below
    const width = Math.max(rect.width, menuWidth)
    const left = width > rect.width ? Math.max(8, Math.min(rect.left + (rect.width - width) / 2, document.documentElement.clientWidth - width - 8)) : rect.left
    pop = { position: 'fixed', left, width, ...(flip ? { bottom: window.innerHeight - rect.top + 6 } : { top: rect.bottom + 6 }) }
  }
  return (
    <div ref={ref} className="relative">
      <button type="button" id={id} role="combobox" aria-haspopup="listbox" aria-required={required || undefined} aria-expanded={open} aria-controls={lid} aria-activedescendant={open ? `${lid}-${active}` : undefined} disabled={disabled} onClick={() => setOpen(!open)} onKeyDown={onKey} {...aria}
        className={cn(ctlBase, ctlState(invalid, valid), 'flex h-10 items-center justify-between px-3 text-left', className)}>
        <span className={cn('truncate', !cur && 'text-slate-400')}>{cur?.label ?? placeholder}</span>
        {chevron && <ChevronsUpDown size={16} className="shrink-0 text-slate-400" aria-hidden />}
      </button>
      {client && createPortal(<AnimatePresence>{open && pop && <motion.div ref={popRef} style={pop} {...popAnim} className="z-[300] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg"><Listbox id={lid} options={options} active={active} setActive={setActive} value={v} onPick={pick} /></motion.div>}</AnimatePresence>, document.body)}
    </div>
  )
}

/* ───────── Combobox (searchable, optional multi) ───────── */
export function Combobox({ options, value, defaultValue, onChange, placeholder = 'Search…', multi, id, invalid, valid, required, loading, ...aria }) {
  const [v, setV] = useControlled(value, defaultValue ?? (multi ? [] : ''), onChange)
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const ref = useRef(); const lid = useId()
  useOutside(ref, () => setOpen(false), open); useEscape(() => setOpen(false), open)
  const filtered = useMemo(() => options.filter((o) => o.label.toLowerCase().includes(q.toLowerCase())), [options, q])
  const pick = (i) => {
    const o = filtered[i]; if (!o || o.disabled) return
    if (multi) { setV(v.includes(o.value) ? v.filter((x) => x !== o.value) : [...v, o.value]); setQ('') }
    else { setV(o.value); setQ(''); setOpen(false) }
  }
  const [active, setActive, onKey] = useListNav(filtered.length, pick, open, setOpen)
  useEffect(() => setActive(0), [q]) // eslint-disable-line
  const cur = !multi && options.find((o) => o.value === v)
  return (
    <div ref={ref} className="relative">
      <div className={cn(ctlBase, ctlState(invalid, valid), 'flex min-h-10 flex-wrap items-center gap-1.5 px-2 py-1 focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-200')} onClick={() => setOpen(true)}>
        {multi && v.map((x) => (
          <span key={x} className="inline-flex h-7 items-center gap-1 rounded-md bg-brand-50 pl-2 pr-1 text-xs font-medium text-brand-700">
            {options.find((o) => o.value === x)?.label}
            <button type="button" aria-label={`Remove ${x}`} onClick={(e) => { e.stopPropagation(); setV(v.filter((y) => y !== x)) }} className="flex h-6 w-6 items-center justify-center rounded hover:bg-brand-100"><X size={12} /></button>
          </span>
        ))}
        <input id={id} role="combobox" aria-required={required || undefined} aria-expanded={open} aria-autocomplete="list" aria-controls={lid} aria-activedescendant={open ? `${lid}-${active}` : undefined} {...aria}
          value={open || multi ? q : cur?.label ?? ''} onChange={(e) => { setQ(e.target.value); setOpen(true) }} onFocus={() => setOpen(true)} onKeyDown={onKey}
          placeholder={multi && v.length ? '' : placeholder} className="h-7 min-w-24 flex-1 bg-transparent px-1 text-sm placeholder:text-slate-400 focus:outline-none" />
        {loading ? <Spinner className="mr-1 text-slate-400" /> : <ChevronsUpDown size={16} className="mr-1 shrink-0 text-slate-400" aria-hidden />}
      </div>
      <AnimatePresence>{open && <Pop className={popCls}><Listbox id={lid} options={filtered} active={active} setActive={setActive} value={v} onPick={pick} multi={multi} /></Pop>}</AnimatePresence>
    </div>
  )
}

/* ───────── Calendar ───────── */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const sameDay = (a, b) => a && b && a.toDateString() === b.toDateString()
/** Month grid. `autoFocus` moves focus to the selected day (or today) on mount; min/max are inclusive days. */
export function Calendar({ value, onChange, min, max, autoFocus }) {
  const today = new Date()
  const lo = min && startOfDay(min), hi = max && startOfDay(max)
  const clamp = (d) => (lo && d < lo ? lo : hi && d > hi ? hi : d)
  const grid = useRef()
  const [view, setView] = useState(() => { const d = clamp(startOfDay(value || today)); return new Date(d.getFullYear(), d.getMonth(), 1) })
  const [focus, setFocus] = useState(() => clamp(startOfDay(value || today)))
  const focusDay = () => grid.current?.querySelector('[role="gridcell"][tabindex="0"]')?.focus({ preventScroll: true })
  useEffect(() => { if (autoFocus) focusDay() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const first = new Date(view.getFullYear(), view.getMonth(), 1)
  const start = new Date(first); start.setDate(1 - first.getDay())
  const days = Array.from({ length: 42 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d })
  // The focusable day follows the visible month, so Tab always reaches the grid.
  const move = (n) => { const m = new Date(view.getFullYear(), view.getMonth() + n, 1); setView(m); setFocus(clamp(new Date(m.getFullYear(), m.getMonth(), Math.min(focus.getDate(), new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate())))) }
  const disabled = (d) => (lo && d < lo) || (hi && d > hi)
  const onKey = (e) => {
    const m = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]
    if (m) { e.preventDefault(); const n = new Date(focus); n.setDate(n.getDate() + m); const d = clamp(n); setFocus(d); setView(new Date(d.getFullYear(), d.getMonth(), 1)); setTimeout(focusDay, 0) }
  }
  return (
    <div ref={grid} className="w-[17.5rem] select-none rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
      <div className="mb-2 flex items-center justify-between">
        <Button variant="ghost" size="icon-sm" aria-label="Previous month" onClick={() => move(-1)}><ChevronLeft size={16} /></Button>
        <div className="text-sm font-semibold" aria-live="polite">{MONTHS[view.getMonth()]} {view.getFullYear()}</div>
        <Button variant="ghost" size="icon-sm" aria-label="Next month" onClick={() => move(1)}><ChevronRight size={16} /></Button>
      </div>
      <div role="grid" onKeyDown={onKey} aria-label={`${MONTHS[view.getMonth()]} ${view.getFullYear()}`}>
        <div role="row" className="grid grid-cols-7">{['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => <div key={d} role="columnheader" className="py-1 text-center text-xs font-medium text-slate-400">{d}</div>)}</div>
        <div role="rowgroup" className="grid grid-cols-7">
          {weeksOf(days).map((week, wi) => <div key={wi} role="row" className="contents">{week.map((d) => {
            const out = d.getMonth() !== view.getMonth(), sel = sameDay(d, value), isFocus = sameDay(d, focus)
            return (
              <button key={d.toISOString()} type="button" role="gridcell" aria-selected={sel} aria-label={dayLabel(d)} disabled={disabled(d)} tabIndex={isFocus ? 0 : -1}
                onClick={() => { setFocus(d); onChange?.(d) }}
                className={cn('mx-auto flex h-9 w-9 items-center justify-center rounded-md text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-30', out && 'text-slate-400', sel ? 'bg-brand-600 font-semibold text-white' : 'hover:bg-slate-100', sameDay(d, today) && !sel && 'font-semibold text-brand-600 ring-1 ring-inset ring-brand-300')}>
                {d.getDate()}
              </button>
            )
          })}</div>)}
        </div>
      </div>
    </div>
  )
}
export const fmtDate = (d) => d?.toLocaleDateString(LOCALE, { month: 'short', day: 'numeric', year: 'numeric' })

/** Button that opens a Calendar; use it instead of <input type="date">. value: Date. min/max are inclusive days. The popover is portalled, so dialogs and cards never clip it. */
export function DatePicker({ value, defaultValue, onChange, placeholder = 'Pick a date', id, invalid, valid, disabled, min, max, className, 'aria-describedby': describedBy }) {
  const [v, setV] = useControlled(value, defaultValue ?? null, onChange)
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState(null)
  const ref = useRef(); const btn = useRef(); const popRef = useRef(); const vid = useId(); const client = useIsClient()
  useOutside([ref, popRef], () => setOpen(false), open)
  const close = () => { setOpen(false); btn.current?.focus() }
  useLayoutEffect(() => {
    if (!open) { setPos(null); return }
    const upd = () => {
      const r = btn.current?.getBoundingClientRect(); if (!r) return
      const w = 280, h = 312, vw = document.documentElement.clientWidth, vh = window.innerHeight
      const below = r.bottom + 6 + h <= vh - 8, above = r.top - 6 - h >= 8
      setPos({ position: 'fixed', left: Math.max(8, Math.min(r.left, vw - w - 8)), top: below ? r.bottom + 6 : above ? r.top - 6 - h : Math.max(8, vh - h - 8) })
    }
    upd()
    window.addEventListener('resize', upd); window.addEventListener('scroll', upd, true)
    return () => { window.removeEventListener('resize', upd); window.removeEventListener('scroll', upd, true) }
  }, [open])
  // Escape closes only the calendar (not a dialog around it); Tab stays inside while it is open.
  const onKey = (e) => {
    if (!open) return
    if (e.key === 'Escape') { e.stopPropagation(); close() }
    else if (e.key === 'Tab' && popRef.current?.contains(e.target)) {
      e.stopPropagation()
      const els = [...popRef.current.querySelectorAll('button:not(:disabled):not([tabindex="-1"])')], i = els.indexOf(document.activeElement)
      if (els.length && (e.shiftKey ? i <= 0 : i === els.length - 1)) { e.preventDefault(); els[e.shiftKey ? els.length - 1 : 0].focus() }
    }
  }
  return (
    <div ref={ref} className={cn('relative w-full sm:w-72', className)} onKeyDown={onKey}>
      <button ref={btn} type="button" id={id} disabled={disabled} aria-haspopup="dialog" aria-expanded={open} aria-describedby={[vid, describedBy].filter(Boolean).join(' ')} onClick={() => setOpen(!open)} className={cn(ctlBase, ctlState(invalid, valid), 'flex h-10 items-center gap-2 px-3 text-left')}>
        <CalIcon size={16} className="text-slate-400" aria-hidden /><span id={vid} className={cn(!v && 'text-slate-400')}>{v ? fmtDate(v) : placeholder}</span>
      </button>
      {client && createPortal(<AnimatePresence>{open && pos && <motion.div ref={popRef} role="dialog" aria-label="Choose date" style={pos} {...popAnim} className="z-[300] rounded-xl shadow-lg"><Calendar autoFocus value={v} min={min} max={max} onChange={(d) => { setV(d); close() }} /></motion.div>}</AnimatePresence>, document.body)}
    </div>
  )
}

/* ───────── Input OTP ───────── */
export function InputOTP({ length = 6, value, onChange, onComplete, invalid, disabled }) {
  const [v, setV] = useControlled(value, '', onChange)
  const refs = useRef([])
  const set = (str) => { const s = str.replace(/\D/g, '').slice(0, length); setV(s); if (s.length === length) onComplete?.(s) }
  return (
    <div role="group" aria-label="One-time code" className="flex gap-2">
      {Array.from({ length }, (_, i) => (
        <input key={i} ref={(el) => (refs.current[i] = el)} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'} maxLength={1} disabled={disabled} aria-label={`Digit ${i + 1}`} value={v[i] || ''}
          onChange={(e) => { const d = e.target.value.replace(/\D/g, ''); if (!d) return; set(v.slice(0, i) + d + v.slice(i + 1)); refs.current[Math.min(i + 1, length - 1)]?.focus() }}
          onKeyDown={(e) => { if (e.key === 'Backspace') { e.preventDefault(); set(v.slice(0, i) + v.slice(i + 1)); refs.current[Math.max(i - (v[i] ? 0 : 1), 0)]?.focus() } else if (e.key === 'ArrowLeft') refs.current[i - 1]?.focus(); else if (e.key === 'ArrowRight') refs.current[i + 1]?.focus() }}
          onPaste={(e) => { e.preventDefault(); set(e.clipboardData.getData('text')); refs.current[Math.min(length - 1, e.clipboardData.getData('text').length)]?.focus() }}
          onFocus={(e) => e.target.select()}
          className={cn('h-12 w-10 rounded-md border bg-white text-center text-lg font-semibold shadow-xs focus:outline-none focus:ring-2 disabled:bg-slate-50 sm:w-12', invalid ? 'border-danger-600 focus:ring-red-200' : 'border-slate-300 focus:border-brand-600 focus:ring-brand-200')} />
      ))}
    </div>
  )
}

/* ───────── File upload ───────── */
const fmtSize = (b) => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`)
/** Drag & drop file picker.
 *  onChange(files): the valid File objects currently listed (submit them with the form), after every add or remove.
 *  upload(file, onProgress): optional; uploads one file right away and returns a promise (its result goes to onUploaded(file, result)).
 *  Call onProgress(0–100) while it runs; a rejected promise shows its message on that file and onChange runs again without it.
 *  Without upload, files are only listed. */
export function FileUpload({ accept, multiple = true, maxSizeMB = 5, hint = 'PNG, JPG or PDF up to 5MB', disabled, onChange, upload, onUploaded }) {
  const [files, setFiles] = useState([])
  const [drag, setDrag] = useState(false)
  const inp = useRef(); const seq = useRef(0)
  const listed = useRef([])   // the latest list, for callbacks that finish after a re-render
  const commit = (next) => { listed.current = next; setFiles(next); onChange?.(next.filter((f) => !f.error).map((f) => f.file)) }
  const patch = (id, v) => { const next = listed.current.map((f) => (f.id === id ? { ...f, ...v } : f)); if (v.error) commit(next); else { listed.current = next; setFiles(next) } }
  const add = (list) => {
    const next = [...list].map((file) => ({ id: `f${seq.current++}`, file, name: file.name, size: file.size, progress: upload ? 0 : null, error: file.size > maxSizeMB * 1e6 ? `Exceeds ${maxSizeMB}MB limit` : null }))
    commit(multiple ? [...listed.current, ...next] : next)
    if (upload) next.filter((n) => !n.error).forEach((n) => {
      Promise.resolve(upload(n.file, (pct) => patch(n.id, { progress: Math.max(0, Math.min(100, pct)) })))
        .then((res) => { patch(n.id, { progress: 100 }); onUploaded?.(n.file, res) })
        .catch((e) => patch(n.id, { error: e?.message || 'Upload failed' }))
    })
  }
  return (
    <div>
      <div onDragOver={(e) => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); !disabled && add(e.dataTransfer.files) }}
        className={cn('flex flex-col items-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors', disabled ? 'cursor-not-allowed border-slate-200 bg-slate-50' : drag ? 'border-brand-500 bg-brand-50' : 'border-slate-300 bg-white')} aria-disabled={disabled || undefined}>
        <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-600"><UploadCloud size={20} aria-hidden /></span>
        <p className="text-sm text-slate-600"><button type="button" disabled={disabled} onClick={() => inp.current.click()} className="font-semibold text-brand-700 enabled:hover:underline disabled:cursor-not-allowed disabled:text-slate-600">Click to upload</button> or drag and drop</p>
        <p className="mt-1 text-xs text-slate-500">{hint}</p>
        <input ref={inp} type="file" hidden accept={accept} multiple={multiple} onChange={(e) => { add(e.target.files); e.target.value = '' }} aria-label="Upload files" />
      </div>
      {files.length > 0 && (
        <ul className="mt-3 space-y-2" aria-live="polite">
          {files.map((f) => (
            <li key={f.id} className={cn('flex items-center gap-3 rounded-lg border bg-white p-3', f.error ? 'border-red-200' : 'border-slate-200')}>
              <FileIcon size={20} className="shrink-0 text-slate-400" aria-hidden />
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-2 text-sm"><span className="truncate font-medium">{f.name}</span><span className="shrink-0 text-slate-500">{fmtSize(f.size)}</span></div>
                {f.error ? <p className="text-xs text-danger-600">{f.error}</p> : f.progress === null ? <p className="mt-0.5 text-xs text-slate-500">Ready to submit</p> : (
                  <div className="mt-1.5 flex items-center gap-2"><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200"><div className={cn('h-full rounded-full transition-all', f.progress >= 100 ? 'bg-success-600' : 'bg-brand-600')} style={{ width: `${f.progress}%` }} /></div><span className="w-9 text-right text-xs text-slate-500">{f.progress >= 100 ? 'Done' : `${Math.round(f.progress)}%`}</span></div>
                )}
              </div>
              <button type="button" aria-label={`Remove ${f.name}`} onClick={() => commit(listed.current.filter((x) => x.id !== f.id))} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X size={16} /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* ───────── Questionnaire (multi-step survey) ───────── */
export function Questionnaire({ questions, onFinish }) {
  const [i, setI] = useState(0)
  const [ans, setAns] = useState({})
  const [done, setDone] = useState(false)
  const q = questions[i]
  const next = () => (i === questions.length - 1 ? (setDone(true), onFinish?.(ans)) : setI(i + 1))
  if (done) return (
    <div className="flex flex-col items-center py-6 text-center"><span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-success-50 text-success-600"><Check size={24} /></span>
      <h3 className="h4">Thanks for your feedback!</h3><p className="mt-1 text-sm text-slate-500">You answered {Object.keys(ans).length} of {questions.length} questions.</p>
      <Button variant="outline" size="sm" className="mt-4" onClick={() => { setDone(false); setI(0); setAns({}) }}>Restart</Button></div>
  )
  return (
    <div>
      <div className="mb-4 flex items-center justify-between text-xs text-slate-500"><span>Question {i + 1} of {questions.length}</span><span>{Math.round((i / questions.length) * 100)}% complete</span></div>
      <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-slate-200"><motion.div className="h-full bg-brand-600" animate={{ width: `${((i + 1) / questions.length) * 100}%` }} /></div>
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.15 }}>
          <h3 className="mb-3 text-base font-semibold" id={`q-${i}`}>{q.text}</h3>
          {q.type === 'rating' ? (
            <div role="radiogroup" aria-labelledby={`q-${i}`} onKeyDown={radioKeys} className="flex gap-2">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={ans[q.id] === n} tabIndex={radioTabIndex(n - 1, (ans[q.id] ?? 0) - 1)} onClick={() => setAns({ ...ans, [q.id]: n })} className={cn('h-11 w-11 rounded-md border text-sm font-semibold transition-colors', ans[q.id] === n ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 hover:bg-slate-50')}>{n}</button>)}</div>
          ) : q.type === 'text' ? (
            <Textarea aria-labelledby={`q-${i}`} value={ans[q.id] || ''} onChange={(e) => setAns({ ...ans, [q.id]: e.target.value })} placeholder="Type your answer…" rows={3} />
          ) : (
            <RadioGroup cards label={q.text} options={q.options.map((o) => ({ value: o, label: o }))} value={ans[q.id] ?? ''} onChange={(x) => setAns({ ...ans, [q.id]: x })} />
          )}
        </motion.div>
      </AnimatePresence>
      <div className="mt-6 flex justify-between"><Button variant="ghost" disabled={i === 0} onClick={() => setI(i - 1)}>Back</Button><Button onClick={next} disabled={q.required && !ans[q.id]}>{i === questions.length - 1 ? 'Submit' : 'Next'}</Button></div>
    </div>
  )
}

/** Search field with the library's own clear button (shown while a controlled `value` is not empty). */
export function SearchInput({ value, onChange, placeholder = 'Search…', className, ...p }) {
  const clear = (e) => { const input = e.currentTarget.parentElement.parentElement.querySelector('input'); onChange?.({ target: { value: '' } }); input?.focus() }
  return <InputGroup className={className} left={<Search size={16} aria-hidden />} value={value} onChange={onChange} placeholder={placeholder} aria-label={placeholder} type="search"
    right={value && !p.disabled ? <button type="button" aria-label="Clear search" onClick={clear} className="flex h-6 w-6 items-center justify-center rounded hover:bg-slate-100 hover:text-slate-700"><X size={14} aria-hidden /></button> : undefined} {...p} />
}
