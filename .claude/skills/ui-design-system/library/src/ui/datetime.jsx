import { useState, useRef, useId, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Calendar as CalIcon, Clock, ArrowRight } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { useOutside, useControlled, usePopup, trapTab, useIsClient } from '../lib/hooks.js'
import { addDays, addMonths, monthGrid, monthLabel, sameDay, sameMonth, startOfDay, startOfMonth, WEEKDAYS, fmtShort, weeksOf, dayLabel, isoDate } from '../lib/date.js'
import { Button } from './base.jsx'
import { Select } from './forms.jsx'

const ctl = 'rounded-md border border-slate-300 bg-white text-sm text-slate-900 shadow-xs transition-colors focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-200'

function Month({ month, range, hover, onPick, onHover, min, max, focus, setFocus, showPrev, showNext, onMove }) {
  const cells = monthGrid(month)
  const { from, to } = range
  const end = to || (from && hover && hover >= from ? hover : null)
  const inRange = (d) => from && end && d > from && d < end
  return (
    <div className="w-[17.5rem]">
      <div className="mb-2 flex h-8 items-center justify-between">
        <button type="button" onClick={() => onMove(-1)} aria-label="Previous month" className={cn('flex h-8 w-8 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100', !showPrev && 'invisible')}><ChevronLeft size={16} /></button>
        <p className="text-sm font-semibold" aria-live="polite">{monthLabel(month)}</p>
        <button type="button" onClick={() => onMove(1)} aria-label="Next month" className={cn('flex h-8 w-8 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100', !showNext && 'invisible')}><ChevronRight size={16} /></button>
      </div>
      <div role="grid" aria-label={monthLabel(month)}>
        <div role="row" className="grid grid-cols-7">{WEEKDAYS.map((w) => <span key={w} role="columnheader" className="flex h-8 items-center justify-center text-xs font-medium text-slate-500">{w[0]}<span className="sr-only">{w}</span></span>)}</div>
        <div role="rowgroup" className="grid grid-cols-7">
          {weeksOf(cells).map((week, wi) => <div key={wi} role="row" className="contents">{week.map((d) => {
            const out = !sameMonth(d, month)
            const dis = (min && d < min) || (max && d > max)
            const isFrom = sameDay(d, from), isTo = sameDay(d, end)
            const mid = inRange(d)
            return (
              <div key={d.toISOString()} role="gridcell" className={cn('relative flex h-9 items-center justify-center', mid && 'bg-brand-50', isFrom && end && !sameDay(from, end) && 'rounded-l-full bg-brand-50', isTo && from && !sameDay(from, end) && 'rounded-r-full bg-brand-50')}>
                {out ? null : (
                  <button type="button" data-day={isoDate(d)} disabled={dis} tabIndex={sameDay(d, focus) ? 0 : -1} aria-label={dayLabel(d)} aria-pressed={isFrom || isTo}
                    onClick={() => { onPick(d); setFocus(d) }} onMouseEnter={() => onHover(d)} onFocus={() => onHover(d)}
                    className={cn('flex h-9 w-9 items-center justify-center rounded-full text-sm tabular-nums transition-colors disabled:opacity-30',
                      isFrom || isTo ? 'bg-brand-600 font-semibold text-white' : mid ? 'text-brand-700 hover:bg-brand-100' : 'text-slate-700 hover:bg-slate-100',
                      sameDay(d, new Date()) && !(isFrom || isTo) && 'font-semibold text-brand-600 ring-1 ring-inset ring-brand-200')}>{d.getDate()}</button>
                )}
              </div>
            )
          })}</div>)}
        </div>
      </div>
    </div>
  )
}

const presetList = () => {
  const t = startOfDay(new Date())
  return [
    { label: 'Today', range: { from: t, to: t } },
    { label: 'Last 7 days', range: { from: addDays(t, -6), to: t } },
    { label: 'Last 30 days', range: { from: addDays(t, -29), to: t } },
    { label: 'This month', range: { from: startOfMonth(t), to: t } },
    { label: 'Last month', range: { from: addMonths(t, -1), to: addDays(startOfMonth(t), -1) } },
  ]
}

/* ───────── Date range picker ───────── */
/** Two-month range picker with presets. value: { from: Date, to: Date } */
export function DateRangePicker({ value, defaultValue, onChange, placeholder = 'Select date range', presets = true, className, align = 'start' }) {
  const [v, setV] = useControlled(value, defaultValue ?? { from: null, to: null }, onChange)
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(v)
  const [hover, setHover] = useState(null)
  const [month, setMonth] = useState(() => startOfMonth(v.from || new Date()))
  const [focus, setFocus] = useState(v.from || new Date())
  const ref = useRef(); const btn = useRef(); const id = useId(); const client = useIsClient()
  const place = usePopup(ref, open, { align })
  useOutside([ref, place.ref], () => setOpen(false), open)
  const close = () => { setOpen(false); btn.current?.focus() }
  const focusDay = (d) => place.ref.current?.querySelector(`[data-day="${isoDate(d)}"]`)?.focus({ preventScroll: true })
  useEffect(() => { if (open) focusDay(focus) }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = () => { if (!open) { setDraft(v); setMonth(startOfMonth(v.from || new Date())); setFocus(v.from || new Date()) } setOpen(!open) }
  const goMonth = (n) => { const m = addMonths(month, n); setMonth(m); setFocus(m) }
  // Arrow keys move between days (and months); Escape closes only the picker, Tab stays inside it.
  const onKey = (e) => {
    if (!open) return
    if (e.key === 'Escape') { e.stopPropagation(); close(); return }
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]
    if (step && e.target.dataset?.day) {
      e.preventDefault()
      const d = addDays(focus, step), next = addMonths(month, 1)
      setFocus(d)
      if (!sameMonth(d, month) && !(sameMonth(d, next) && window.matchMedia('(min-width: 768px)').matches)) setMonth(startOfMonth(d))
      setTimeout(() => focusDay(d), 0)
    } else trapTab(e, place.ref.current)
  }
  const pick = (d) => {
    if (!draft.from || draft.to) setDraft({ from: d, to: null })
    else if (d < draft.from) setDraft({ from: d, to: draft.from })
    else setDraft({ from: draft.from, to: d })
  }
  const apply = () => { if (draft.from) { setV({ from: draft.from, to: draft.to || draft.from }); close() } }
  const label = v.from ? (sameDay(v.from, v.to) ? fmtShort(v.from) + `, ${v.from.getFullYear()}` : `${fmtShort(v.from)} – ${fmtShort(v.to)}, ${v.to.getFullYear()}`) : null
  const days = draft.from && (draft.to || draft.from) ? Math.round(((draft.to || draft.from) - draft.from) / 86400000) + 1 : 0
  return (
    <div ref={ref} className={cn('relative inline-block', className)} onKeyDown={onKey}>
      <button ref={btn} type="button" aria-haspopup="dialog" aria-expanded={open} aria-controls={id} onClick={toggle} className={cn(ctl, 'flex h-10 w-full min-w-64 items-center gap-2 px-3 text-left')}>
        <CalIcon size={16} className="shrink-0 text-slate-400" aria-hidden /><span className={cn('flex-1 truncate', !label && 'text-slate-400')}>{label || placeholder}</span>
      </button>
      {client && createPortal(<AnimatePresence>
        {open && (
          <motion.div data-popup ref={place.ref} style={place.style} id={id} role="dialog" aria-label="Choose date range" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}
            className="z-[300] max-w-[calc(100vw-1rem)] rounded-xl border border-slate-200 bg-white shadow-lg">
            <div className="flex flex-col sm:flex-row">
              {presets && (
                <div className="flex gap-1 overflow-x-auto border-b border-slate-200 p-2 sm:w-36 sm:flex-col sm:border-b-0 sm:border-r">
                  {presetList().map((p) => <button key={p.label} type="button" onClick={() => { setDraft(p.range); setMonth(startOfMonth(p.range.from)); setFocus(p.range.from) }} className="shrink-0 rounded-md px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-slate-100">{p.label}</button>)}
                </div>
              )}
              <div className="max-w-full overflow-x-auto p-3" onMouseLeave={() => setHover(null)}>
                <div className="flex gap-6">
                  <Month month={month} range={draft} hover={hover} onPick={pick} onHover={setHover} focus={focus} setFocus={setFocus} showPrev showNext onMove={goMonth} />
                  <div className="hidden md:block"><Month month={addMonths(month, 1)} range={draft} hover={hover} onPick={pick} onHover={setHover} focus={focus} setFocus={setFocus} showPrev showNext onMove={goMonth} /></div>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-4 py-3">
              <p className="text-sm text-slate-500" aria-live="polite">{days ? `${days} day${days > 1 ? 's' : ''} selected` : 'Pick a start date'}</p>
              <div className="flex gap-2"><Button variant="ghost" size="sm" onClick={() => { setDraft({ from: null, to: null }) }}>Clear</Button><Button size="sm" disabled={!draft.from} onClick={apply}>Apply</Button></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>, document.body)}
    </div>
  )
}

/* ───────── Time picker ───────── */
const two = (n) => ({ value: n, label: String(n).padStart(2, '0') })
const hours = Array.from({ length: 12 }, (_, i) => two(i + 1))
const periods = ['AM', 'PM'].map((x) => ({ value: x, label: x }))
/** 12-hour time picker built from the library's own Select. value: "HH:mm" (24h). */
export function TimePicker({ value, defaultValue = '09:00', onChange, minuteStep = 5, label = 'Time', disabled, className }) {
  const [v, setV] = useControlled(value, defaultValue, onChange)
  const [h24, m] = v.split(':').map(Number)
  const pm = h24 >= 12, h12 = h24 % 12 || 12
  const mins = Array.from({ length: 60 / minuteStep }, (_, i) => two(i * minuteStep))
  const set = (h, mm, isPm) => setV(`${String((h % 12) + (isPm ? 12 : 0)).padStart(2, '0')}:${String(mm).padStart(2, '0')}`)
  const seg = { disabled, chevron: false, menuWidth: 96 }
  const sel = 'h-9.5 justify-center rounded-none border-0 bg-transparent px-2 text-center tabular-nums shadow-none hover:bg-slate-50 focus-visible:bg-slate-100 focus-visible:ring-0 aria-expanded:bg-slate-100 disabled:bg-transparent'
  return (
    <div role="group" aria-label={label} className={cn('inline-flex h-10 items-center rounded-md border border-slate-300 bg-white shadow-xs focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-200', disabled && 'opacity-50', className)}>
      <Clock size={16} className="ml-3 text-slate-400" aria-hidden />
      <Select {...seg} aria-label="Hour" options={hours} value={h12} onChange={(h) => set(h, m, pm)} className={cn(sel, 'w-14')} />
      <span aria-hidden className="text-slate-400">:</span>
      <Select {...seg} aria-label="Minute" options={mins} value={m - (m % minuteStep)} onChange={(x) => set(h12, x, pm)} className={cn(sel, 'w-14')} />
      <Select {...seg} aria-label="AM or PM" options={periods} value={pm ? 'PM' : 'AM'} onChange={(x) => set(h12, m, x === 'PM')} className={cn(sel, 'w-16 rounded-r-md border-l border-slate-200')} />
    </div>
  )
}

/** Start–end time pair with validation that end is after start. */
export function TimeRange({ value, defaultValue = { from: '09:00', to: '17:00' }, onChange }) {
  const [v, setV] = useControlled(value, defaultValue, onChange)
  const bad = v.from >= v.to
  return (
    <div>
      <div className="@container"><div className="flex flex-wrap items-center gap-2"><TimePicker label="Start time" value={v.from} onChange={(from) => setV({ ...v, from })} /><ArrowRight size={16} className="hidden text-slate-400 @md:block" aria-hidden /><TimePicker label="End time" value={v.to} onChange={(to) => setV({ ...v, to })} /></div></div>
      {bad && <p role="alert" className="mt-1.5 text-sm text-danger-600">End time must be after the start time.</p>}
    </div>
  )
}
