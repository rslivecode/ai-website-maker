import { useState, useMemo, useRef, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { Button } from './base.jsx'
import { Dialog } from './overlays.jsx'
import { Field, Input, DatePicker, ToggleGroup } from './forms.jsx'
import { TimePicker } from './datetime.jsx'
import { addDays, addMonths, fmtLong, fmtTime, fromIso, isoDate, monthGrid, monthLabel, sameDay, sameMonth, startOfDay, startOfWeek, toMinutes, WEEKDAYS, weeksOf } from '../lib/date.js'
import { LOCALE } from '../lib/format.js'
import { radioKeys, radioTabIndex } from '../lib/hooks.js'

const shortTime = (t) => fmtTime(t).replace(':00', '').replace(' ', '').toLowerCase()   // "10:00 AM" -> "10am"

export const EVENT_COLORS = {
  brand: { chip: 'border-brand-600 bg-brand-50 text-brand-700', dot: 'bg-brand-600' },
  success: { chip: 'border-success-600 bg-success-50 text-success-700', dot: 'bg-success-600' },
  warning: { chip: 'border-warning-600 bg-warning-50 text-warning-700', dot: 'bg-warning-600' },
  danger: { chip: 'border-danger-600 bg-danger-50 text-danger-700', dot: 'bg-danger-600' },
  sky: { chip: 'border-sky-500 bg-sky-50 text-sky-700', dot: 'bg-sky-500' },
}
const HOUR_H = 56, FIRST = 6, LAST = 22
const hoursList = Array.from({ length: LAST - FIRST }, (_, i) => FIRST + i)
const hourLabel = (h) => `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`

/** Lay out overlapping events side by side. */
function layout(list) {
  const sorted = [...list].sort((a, b) => toMinutes(a.start) - toMinutes(b.start) || toMinutes(b.end) - toMinutes(a.end))
  const out = []; let cluster = []; let clusterEnd = -1
  const flush = () => { const n = Math.max(1, ...cluster.map((c) => c.col + 1)); cluster.forEach((c) => out.push({ ...c, cols: n })); cluster = []; clusterEnd = -1 }
  for (const e of sorted) {
    const s = toMinutes(e.start), en = toMinutes(e.end)
    if (cluster.length && s >= clusterEnd) flush()
    const used = cluster.filter((c) => toMinutes(c.e.end) > s).map((c) => c.col)
    let col = 0; while (used.includes(col)) col++
    cluster.push({ e, col }); clusterEnd = Math.max(clusterEnd, en)
  }
  flush()
  return out
}

function EventForm({ draft, onClose, onSave, onDelete }) {
  const [e, setE] = useState(draft)
  const [err, setErr] = useState('')
  const editing = !!draft.id
  const save = () => {
    if (!e.title.trim()) return setErr('Please add a title.')
    if (e.start >= e.end) return setErr('End time must be after the start time.')
    onSave({ ...e, title: e.title.trim() })
  }
  return (
    <Dialog open onClose={onClose} title={editing ? 'Edit event' : 'New event'} description={fmtLong(fromIso(e.date))}
      footer={<>{editing && <Button variant="ghost" className="mr-auto text-danger-600" leftIcon={Trash2} onClick={() => onDelete(e.id)}>Delete</Button>}<Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={save}>{editing ? 'Save changes' : 'Add event'}</Button></>}>
      <div className="space-y-4">
        <Field label="Title" required error={err && !e.title.trim() ? err : undefined}><Input autoFocus value={e.title} onChange={(x) => { setE({ ...e, title: x.target.value }); setErr('') }} placeholder="e.g. Parent–teacher meeting" /></Field>
        <Field label="Date"><DatePicker value={fromIso(e.date)} onChange={(d) => setE({ ...e, date: isoDate(d) })} className="sm:w-full" /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Starts"><TimePicker label="Start time" value={e.start} onChange={(start) => { setE({ ...e, start }); setErr('') }} minuteStep={15} className="w-full" /></Field>
          <Field label="Ends"><TimePicker label="End time" value={e.end} onChange={(end) => { setE({ ...e, end }); setErr('') }} minuteStep={15} className="w-full" /></Field>
        </div>
        {err && e.title.trim() && <p role="alert" className="text-sm text-danger-600">{err}</p>}
        <fieldset><legend className="mb-2 text-sm font-medium">Color</legend>
          <div className="flex gap-2" role="radiogroup" aria-label="Event color" onKeyDown={radioKeys}>{Object.entries(EVENT_COLORS).map(([k, c], i, all) => (
            <button key={k} type="button" role="radio" aria-checked={e.color === k} tabIndex={radioTabIndex(i, all.findIndex(([x]) => x === e.color))} aria-label={k} onClick={() => setE({ ...e, color: k })} className={cn('h-7 w-7 rounded-full ring-offset-2 ring-offset-white transition', c.dot, e.color === k ? 'ring-2 ring-slate-900' : 'hover:scale-110')} />
          ))}</div>
        </fieldset>
      </div>
    </Dialog>
  )
}

/** Month / week / day calendar with create, edit, delete and drag-to-reschedule (month view). */
export function FullCalendar({ events, onChange, defaultView = 'month', className }) {
  const [view, setView] = useState(defaultView)
  const [cursor, setCursor] = useState(() => startOfDay(new Date()))
  const [draft, setDraft] = useState(null)
  const [dragId, setDragId] = useState(null)
  const [over, setOver] = useState(null)
  const scroller = useRef()
  const today = new Date()

  useEffect(() => { if (view !== 'month' && scroller.current) scroller.current.scrollTop = (8 - FIRST) * HOUR_H }, [view])

  const byDay = useMemo(() => { const m = {}; events.forEach((e) => (m[e.date] ||= []).push(e)); Object.values(m).forEach((l) => l.sort((a, b) => a.start.localeCompare(b.start))); return m }, [events])
  const step = (n) => setCursor(view === 'month' ? addMonths(cursor, n) : addDays(cursor, n * (view === 'week' ? 7 : 1)))
  const title = view === 'month' ? monthLabel(cursor) : view === 'week' ? `${startOfWeek(cursor).toLocaleDateString(LOCALE, { month: 'short', day: 'numeric' })} – ${addDays(startOfWeek(cursor), 6).toLocaleDateString(LOCALE, { month: 'short', day: 'numeric', year: 'numeric' })}` : fmtLong(cursor)
  const create = (date, start = '09:00') => { const h = toMinutes(start); const end = `${String(Math.min(23, Math.floor((h + 60) / 60))).padStart(2, '0')}:${String((h + 60) % 60).padStart(2, '0')}`; setDraft({ title: '', date: isoDate(date), start, end, color: 'brand' }) }
  const save = (e) => { onChange(e.id ? events.map((x) => (x.id === e.id ? e : x)) : [...events, { ...e, id: 'e' + Math.random().toString(36).slice(2, 8) }]); setDraft(null) }
  const del = (id) => { onChange(events.filter((e) => e.id !== id)); setDraft(null) }
  const drop = (date) => { if (!dragId) return; onChange(events.map((e) => (e.id === dragId ? { ...e, date: isoDate(date) } : e))); setDragId(null); setOver(null) }

  const chip = (e, compact) => (
    <button key={e.id} type="button" draggable={view === 'month'} onDragStart={(ev) => { setDragId(e.id); ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', e.id) }} onDragEnd={() => { setDragId(null); setOver(null) }}
      onClick={(ev) => { ev.stopPropagation(); setDraft(e) }} aria-label={`${compact ? `${shortTime(e.start)} ` : ''}${e.title}, ${fmtTime(e.start)} to ${fmtTime(e.end)}. Edit`}
      className={cn('block min-h-6 w-full truncate rounded-md border-l-[3px] px-1.5 py-1 text-left text-xs font-medium transition-opacity hover:brightness-95', EVENT_COLORS[e.color || 'brand'].chip, dragId === e.id && 'opacity-40')}>
      {compact && <span className="font-normal">{shortTime(e.start)} </span>}{e.title}
    </button>
  )

  const days = view === 'week' ? Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(cursor), i)) : [cursor]
  const now = today.getHours() * 60 + today.getMinutes()

  return (
    <div className={cn('rounded-xl border border-slate-200 bg-white', className)}>
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 p-3 sm:p-4">
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon-sm" aria-label="Previous" onClick={() => step(-1)}><ChevronLeft size={16} /></Button>
          <Button variant="outline" size="icon-sm" aria-label="Next" onClick={() => step(1)}><ChevronRight size={16} /></Button>
          <Button variant="outline" size="sm" className="ml-1" onClick={() => setCursor(startOfDay(new Date()))}>Today</Button>
        </div>
        <h3 className="min-w-0 flex-1 text-base font-semibold sm:text-lg" aria-live="polite">{title}</h3>
        <ToggleGroup label="Calendar view" size="sm" value={view} onChange={(v) => v && setView(v)} items={[{ value: 'month', label: 'Month view', text: 'Month' }, { value: 'week', label: 'Week view', text: 'Week' }, { value: 'day', label: 'Day view', text: 'Day' }]} />
        <Button size="sm" leftIcon={Plus} onClick={() => create(cursor)}>New event</Button>
      </div>

      {view === 'month' ? (
        <div role="grid" aria-label={monthLabel(cursor)}>
          <div role="row" className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">{WEEKDAYS.map((w) => <div key={w} role="columnheader" className="px-2 py-2 text-center sm:text-left"><span className="sm:hidden">{w[0]}</span><span className="hidden sm:inline">{w}</span></div>)}</div>
          <div role="rowgroup" className="grid grid-cols-7">
            {weeksOf(monthGrid(cursor)).map((week, wi) => <div key={wi} role="row" className="contents">{week.map((d, di) => { const i = wi * 7 + di
              const list = byDay[isoDate(d)] || []; const isToday = sameDay(d, today); const out = !sameMonth(d, cursor)
              return (
                <div key={i} role="gridcell" onClick={() => (window.matchMedia('(max-width: 639px)').matches && list.length ? (setCursor(d), setView('day')) : create(d))} onDragOver={(e) => { e.preventDefault(); setOver(isoDate(d)) }} onDragLeave={() => setOver(null)} onDrop={(e) => { e.preventDefault(); drop(d) }}
                  className={cn('group min-h-[3.75rem] cursor-pointer border-b border-r border-slate-200 p-1 transition-colors last:border-r-0 sm:min-h-[7rem] sm:p-1.5 [&:nth-child(7n)]:border-r-0', out && 'bg-slate-50/70', over === isoDate(d) && 'bg-brand-50')}>
                  <div className="flex items-center justify-between">
                    <span className={cn('flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-xs font-medium tabular-nums', isToday ? 'bg-brand-600 text-white' : out ? 'text-slate-500' : 'text-slate-700')}>{d.getDate()}</span>
                    <button type="button" aria-label={`Add event on ${d.toDateString()}`} onClick={(e) => { e.stopPropagation(); create(d) }} className="hidden h-6 w-6 items-center justify-center rounded text-slate-400 opacity-0 hover:bg-slate-100 focus:opacity-100 group-hover:opacity-100 sm:flex"><Plus size={12} /></button>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1 px-0.5 sm:hidden" aria-hidden>{list.slice(0, 4).map((e) => <span key={e.id} className={cn('h-1.5 w-1.5 rounded-full', EVENT_COLORS[e.color || 'brand'].dot)} />)}</div>
                  <div className="mt-1 hidden space-y-0.5 sm:block">
                    {list.slice(0, 3).map((e) => chip(e, true))}
                    {list.length > 3 && <button type="button" onClick={(ev) => { ev.stopPropagation(); setCursor(d); setView('day') }} className="min-h-6 rounded px-1.5 text-left text-xs font-medium text-slate-500 hover:text-brand-600">+{list.length - 3} more</button>}
                  </div>
                </div>
              )
            })}</div>)}
          </div>
        </div>
      ) : (
        <div ref={scroller} className="scroll-thin max-h-[34rem] overflow-auto">
          <div className={view === 'week' ? 'min-w-[44rem]' : ''}>
            <div className="sticky top-0 z-20 flex border-b border-slate-200 bg-white">
              <div className="w-14 shrink-0" />
              {days.map((d) => <div key={d.toISOString()} className="flex-1 border-l border-slate-200 py-2 text-center"><p className="text-xs font-medium text-slate-500">{WEEKDAYS[d.getDay()]}</p><p className={cn('mx-auto mt-0.5 flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold', sameDay(d, today) ? 'bg-brand-600 text-white' : 'text-slate-900')}>{d.getDate()}</p></div>)}
            </div>
            <div className="relative flex" style={{ height: (LAST - FIRST) * HOUR_H }}>
              <div className="w-14 shrink-0">{hoursList.map((h) => <div key={h} className="relative text-right" style={{ height: HOUR_H }}><span className="absolute -top-2 right-2 text-[11px] text-slate-500">{h === FIRST ? '' : hourLabel(h)}</span></div>)}</div>
              {days.map((d) => {
                const list = layout((byDay[isoDate(d)] || []).filter((e) => toMinutes(e.start) < LAST * 60 && toMinutes(e.end) > FIRST * 60))
                return (
                  <div key={d.toISOString()} className="relative flex-1 border-l border-slate-200" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); const min = Math.floor(((e.clientY - r.top) / HOUR_H) * 2) * 30 + FIRST * 60; create(d, `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`) }}>
                    {hoursList.map((h) => <div key={h} className="border-t border-slate-100" style={{ height: HOUR_H }} />)}
                    {sameDay(d, today) && now >= FIRST * 60 && now < LAST * 60 && <div aria-hidden className="pointer-events-none absolute inset-x-0 z-10 flex items-center" style={{ top: ((now - FIRST * 60) / 60) * HOUR_H }}><span className="-ml-1 h-2 w-2 rounded-full bg-danger-600" /><span className="h-px flex-1 bg-danger-600" /></div>}
                    {list.map(({ e, col, cols }) => {
                      const top = ((Math.max(toMinutes(e.start), FIRST * 60) - FIRST * 60) / 60) * HOUR_H, h = Math.max(22, ((Math.min(toMinutes(e.end), LAST * 60) - Math.max(toMinutes(e.start), FIRST * 60)) / 60) * HOUR_H)
                      return (
                        <button key={e.id} type="button" onClick={(ev) => { ev.stopPropagation(); setDraft(e) }} aria-label={`${e.title} ${fmtTime(e.start)} – ${fmtTime(e.end)}. Edit`}
                          className={cn('absolute overflow-hidden rounded-md border-l-[3px] px-1.5 py-1 text-left text-xs transition hover:brightness-95', EVENT_COLORS[e.color || 'brand'].chip)} style={{ top, height: h - 2, left: `calc(${(col / cols) * 100}% + 2px)`, width: `calc(${100 / cols}% - 4px)` }}>
                          <span className="block truncate font-semibold">{e.title}</span>{h > 36 && <span className="block truncate opacity-80">{fmtTime(e.start)} – {fmtTime(e.end)}</span>}
                        </button>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
      {draft && <EventForm key={draft.id || 'new'} draft={draft} onClose={() => setDraft(null)} onSave={save} onDelete={del} />}
    </div>
  )
}
