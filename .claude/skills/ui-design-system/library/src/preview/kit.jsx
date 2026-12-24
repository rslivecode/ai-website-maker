import { useState } from 'react'
import { cn } from '../lib/cn.js'
import { Check } from 'lucide-react'
import { Tabs } from '../ui/nav.jsx'

/** A titled, anchored section on a preview page. */
export function Section({ id, title, description, children, actions }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-24 border-b border-slate-200 py-10 first:pt-0 last:border-0">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div className="max-w-2xl"><h2 id={`${id}-h`} className="h2">{title}</h2>{description && <p className="mt-1.5 text-slate-600">{description}</p>}</div>
        {actions}
      </div>
      <div className="space-y-6">{children}</div>
    </section>
  )
}

/** Preview surface with optional label. */
export function Stage({ label, children, className, pad = true, dots, tone = 'white' }) {
  return (
    <div className="flex min-w-0 flex-col">
      {label && <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>}
      <div className={cn('flex-1 rounded-xl border border-slate-200', tone === 'white' ? 'bg-white' : tone === 'muted' ? 'bg-slate-50' : 'bg-slate-900', pad && 'p-5 sm:p-6', dots && "bg-[radial-gradient(var(--chart-grid)_1px,transparent_1px)] [background-size:16px_16px]", className)}>{children}</div>
    </div>
  )
}
export const Row = ({ children, className }) => <div className={cn('flex flex-wrap items-center gap-3', className)}>{children}</div>
export const Grid = ({ children, className, cols = 'sm:grid-cols-2 lg:grid-cols-3' }) => <div className={cn('grid gap-4 [&>*]:min-w-0', cols, className)}>{children}</div>

/** Block preview frame: adds a viewport-like chrome around a website block. */
export function BlockFrame({ children, label, className, bleed = true }) {
  return (
    <div className="min-w-0">
      {label && <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center gap-1.5 border-b border-slate-200 bg-slate-50 px-3 py-2" aria-hidden><span className="h-2.5 w-2.5 rounded-full bg-slate-300" /><span className="h-2.5 w-2.5 rounded-full bg-slate-300" /><span className="h-2.5 w-2.5 rounded-full bg-slate-300" /></div>
        <div className={cn('relative', !bleed && 'p-6', className)}>{children}</div>
      </div>
    </div>
  )
}

/** Grey page body shown under a header, menu or sidebar demo, so its frame reads as a page and its panel has room to open. */
export const PageSkeleton = ({ className }) => (
  <div aria-hidden className={cn('bg-slate-50 p-6', className)}>
    <div className="mb-4 h-5 w-40 max-w-full rounded bg-slate-200" />
    <div className="grid grid-cols-3 gap-3">{[0, 1, 2].map((i) => <div key={i} className="h-20 rounded-lg border border-slate-200 bg-white" />)}</div>
    <div className="mt-4 h-40 rounded-lg border border-slate-200 bg-white" />
  </div>
)

/** Variant strip with toggleable states (default / loading / empty / error / disabled). */
export function StateTabs({ states = ['ready', 'loading', 'empty', 'error'], children, label = 'State' }) {
  const [s, setS] = useState(states[0])
  return (
    <div>
      <div className="mb-3"><Tabs variant="pills" tabs={states.map((x) => ({ value: x, label: x[0].toUpperCase() + x.slice(1) }))} value={s} onChange={setS} label={label} /></div>
      {children(s)}
    </div>
  )
}

/** Design token swatch. */
export function Swatch({ name, value, text = 'text-white' }) {
  const [copied, setCopied] = useState(false)
  return (
    <button type="button" onClick={() => { navigator.clipboard?.writeText(value).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1200) }} className="group text-left" aria-label={`Copy ${name} ${value}`}>
      <span className={cn('flex h-14 items-end justify-between rounded-lg border border-black/5 p-2 text-xs font-medium transition-transform group-hover:scale-[1.02]', text)} style={{ background: value }}>{copied && <Check size={14} />}</span>
      <span className="mt-1.5 block text-xs font-medium text-slate-700">{name}</span><span className="block font-mono text-[11px] text-slate-500">{value}</span>
    </button>
  )
}

/** Preview only: a pretend upload for FileUpload demos (a real app passes its API call). */
export const demoUpload = (file, onProgress) => new Promise((resolve) => {
  let p = 0
  const t = setInterval(() => { p = Math.min(100, p + 15 + Math.random() * 15); onProgress(p); if (p >= 100) { clearInterval(t); resolve({ name: file.name }) } }, 250)
})
