import { useState, useRef } from 'react'
import { Check, Star } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { useControlled } from '../lib/hooks.js'

/* ───────── Stepper ───────── */
/** Progress indicator for multi-step flows (checkout, admission, onboarding). Click a completed step to go back. */
export function Stepper({ steps, current = 0, onStepClick, orientation = 'horizontal', className, label = 'Progress' }) {
  const vertical = orientation === 'vertical'
  // Labels follow the stepper's own width, not the screen's: in a narrow card only the current step keeps its label (the others stay for screen readers).
  const wide = steps.length > 4 || steps.some((s) => s.description) ? '@2xl:not-sr-only' : steps.length === 4 ? '@lg:not-sr-only' : '@md:not-sr-only'
  return (
    <ol aria-label={label} className={cn(vertical ? 'flex flex-col' : '@container flex w-full items-start', className)}>
      {steps.map((s, i) => {
        const done = i < current, on = i === current, last = i === steps.length - 1
        const clickable = onStepClick && (done || on)
        const Dot = (
          <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors',
            done && 'border-brand-600 bg-brand-600 text-white', on && 'border-brand-600 bg-brand-50 text-brand-700 ring-4 ring-brand-100', !done && !on && 'border-slate-300 bg-white text-slate-500')}>
            {done ? <Check size={16} strokeWidth={3} aria-hidden /> : s.icon ? <s.icon size={16} aria-hidden /> : i + 1}
          </span>
        )
        const Text = (
          <span className={cn('min-w-0 text-left', !vertical && !on && cn('sr-only', wide))}>
            <span className={cn('block text-sm font-semibold', !vertical && 'whitespace-nowrap', on || done ? 'text-slate-900' : 'text-slate-500')}>{s.title}</span>
            {s.description && <span className={cn('block text-xs text-slate-500', !vertical && 'sr-only @2xl:not-sr-only')}>{s.description}</span>}
          </span>
        )
        return (
          <li key={s.title} aria-current={on ? 'step' : undefined} className={cn('relative', vertical ? 'pb-8 last:pb-0' : cn('flex items-center', !last && 'flex-1'))}>
            {clickable
              ? <button type="button" onClick={() => onStepClick(i)} className="flex items-center gap-3 rounded-lg text-left">{Dot}{Text}<span className="sr-only">{done ? ' (completed)' : ' (current)'}</span></button>
              : <div className="flex items-center gap-3">{Dot}{Text}</div>}
            {!last && (vertical
              ? <span aria-hidden className={cn('absolute left-[17px] top-10 h-[calc(100%-2.5rem)] w-0.5', done ? 'bg-brand-600' : 'bg-slate-200')} />
              : <span aria-hidden className={cn('mx-3 h-0.5 flex-1 rounded', done ? 'bg-brand-600' : 'bg-slate-200')} />)}
          </li>
        )
      })}
    </ol>
  )
}

/* ───────── Timeline ───────── */
const toneDot = { brand: 'bg-brand-600 text-white', success: 'bg-success-600 text-white', warning: 'bg-warning-600 text-white', danger: 'bg-danger-600 text-white', neutral: 'bg-slate-200 text-slate-500' }
/** Vertical timeline for order tracking, activity history and audit trails. */
export function Timeline({ items, className }) {
  return (
    <ol className={cn('relative', className)}>
      {items.map((it, i) => {
        const pending = it.status === 'pending'
        const tone = pending ? 'neutral' : it.tone || 'brand'
        const last = i === items.length - 1
        return (
          <li key={i} aria-current={it.status === 'current' ? 'step' : undefined} className={cn('relative flex gap-4', !last && 'pb-6')}>
            {!last && <span aria-hidden className={cn('absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5', pending || items[i + 1]?.status === 'pending' ? 'bg-slate-200' : 'bg-brand-200')} />}
            <span className={cn('relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-4 ring-white', toneDot[tone], it.status === 'current' && 'ring-brand-100')}>
              {it.icon ? <it.icon size={15} aria-hidden /> : <span className="h-2 w-2 rounded-full bg-current" />}
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <p className={cn('text-sm font-semibold', pending ? 'text-slate-500' : 'text-slate-900')}>{it.title}</p>
                {it.time && <time className="text-xs text-slate-500">{it.time}</time>}
              </div>
              {it.description && <p className="mt-0.5 text-sm text-slate-600">{it.description}</p>}
              {it.children}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

/* ───────── Rating input ───────── */
/** Star rating control. Hover preview, half stars, arrow-key and screen-reader support. */
export function RatingInput({ value, defaultValue = 0, onChange, max = 5, allowHalf = false, readOnly = false, size = 24, label = 'Rating', showValue = false, className }) {
  const [v, setV] = useControlled(value, defaultValue, onChange)
  const [hover, setHover] = useState(null)
  const ref = useRef()
  const shown = hover ?? v
  const step = allowHalf ? 0.5 : 1
  const set = (n) => { if (!readOnly) setV(Math.min(max, Math.max(0, n))) }
  const onKey = (e) => {
    if (readOnly) return
    const d = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step }[e.key]
    if (d) { e.preventDefault(); set(v + d) }
    if (e.key === 'Home') { e.preventDefault(); set(0) }
    if (e.key === 'End') { e.preventDefault(); set(max) }
  }
  const pick = (e, i) => {
    if (!allowHalf) return i + 1
    const r = e.currentTarget.getBoundingClientRect()
    return e.clientX - r.left < r.width / 2 ? i + 0.5 : i + 1
  }
  return (
    <div className={cn('inline-flex items-center gap-2', className)}>
      <div ref={ref} {...(readOnly ? { role: 'img', 'aria-label': `${label}: ${v} out of ${max} stars` } : { role: 'slider', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': max, 'aria-valuenow': v, 'aria-valuetext': `${v} out of ${max} stars` })}
        tabIndex={readOnly ? undefined : 0} onKeyDown={onKey} onMouseLeave={() => setHover(null)}
        className="inline-flex gap-0.5 rounded-md focus-visible:outline-2">
        {Array.from({ length: max }, (_, i) => {
          const fill = Math.max(0, Math.min(1, shown - i))
          return (
            <span key={i} onMouseMove={readOnly ? undefined : (e) => setHover(pick(e, i))} onClick={readOnly ? undefined : (e) => set(pick(e, i) === v ? 0 : pick(e, i))}
              className={cn('relative inline-block', !readOnly && 'cursor-pointer transition-transform hover:scale-110')} style={{ width: size, height: size }}>
              <Star size={size} className="absolute inset-0 text-slate-300" aria-hidden />
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}><Star size={size} className="fill-amber-400 text-amber-400" aria-hidden /></span>
            </span>
          )
        })}
      </div>
      {showValue && <span className="text-sm font-medium tabular-nums text-slate-700">{v.toFixed(allowHalf ? 1 : 0)} / {max}</span>}
    </div>
  )
}
