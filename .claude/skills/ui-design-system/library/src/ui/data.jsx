import { useState, useMemo, useRef, useEffect, useLayoutEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowUp, ArrowDown, ArrowUpDown, Copy, Check, AlertCircle, RefreshCw, Send, ArrowDownToLine, CheckCircle2, XCircle, Clock } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { Button, Skeleton, EmptyState, Avatar, Badge } from './base.jsx'
import { Checkbox, SearchInput, DropSelect, Input } from './forms.jsx'
import { Pagination } from './nav.jsx'
import { useControlled, useScrollHint } from '../lib/hooks.js'

/* ───────── Table primitives ───────── */
export function Table({ children, className, caption }) {
  const box = useScrollHint()
  return (
    <div ref={box} className={cn('scroll-thin w-full overflow-x-auto rounded-xl border border-slate-200 bg-white', className)} tabIndex={0} role="region" aria-label={caption || 'Table'}>
      <table className="w-full min-w-max border-collapse text-left text-sm">{caption && <caption className="sr-only">{caption}</caption>}{children}</table>
    </div>
  )
}
export const THead = ({ children }) => <thead className="border-b border-slate-200 bg-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-600">{children}</thead>
export const TH = ({ children, className, sort, onSort, ...p }) => (
  <th scope="col" aria-sort={sort === 'asc' ? 'ascending' : sort === 'desc' ? 'descending' : onSort ? 'none' : undefined} className={cn('whitespace-nowrap px-4 py-3 font-semibold', className)} {...p}>
    {onSort ? <button type="button" onClick={onSort} className="inline-flex min-h-6 items-center gap-1.5 uppercase tracking-wide hover:text-slate-900">{children}{sort === 'asc' ? <ArrowUp size={12} /> : sort === 'desc' ? <ArrowDown size={12} /> : <ArrowUpDown size={12} className="opacity-50" />}</button> : children}
  </th>
)
export const TR = ({ children, className, selected, ...p }) => <tr className={cn('border-b border-slate-100 last:border-0 transition-colors hover:bg-slate-50/70', selected && 'bg-brand-50/50', className)} {...p}>{children}</tr>
export const TD = ({ children, className, ...p }) => <td className={cn('px-4 py-3 text-slate-700', className)} {...p}>{children}</td>

/* ───────── DataTable: search, sort, select, paginate, states ───────── */
/** selected / onSelectChange: the selected row keys (controlled or not). toolbar may be a function (selectedKeys, clear) => node, for bulk actions. */
export function DataTable({ columns, rows, pageSize = 5, searchKeys, selectable, state = 'ready', onRetry, toolbar, filterKey, filterOptions, emptyTitle = 'No results found', caption, rowKey = 'id', selected, onSelectChange }) {
  const [q, setQ] = useState('')
  const [sort, setSort] = useState({ key: null, dir: 'asc' })
  const [page, setPage] = useState(1)
  const [sel, setSel] = useControlled(selected, [], onSelectChange)
  const [filter, setFilter] = useState('all')
  const data = useMemo(() => {
    let r = rows.filter((x) => (!q || (searchKeys || columns.map((c) => c.key)).some((k) => String(x[k]).toLowerCase().includes(q.toLowerCase()))) && (filter === 'all' || !filterKey || x[filterKey] === filter))
    if (sort.key) r = [...r].sort((a, b) => { const A = a[sort.key], B = b[sort.key]; const c = typeof A === 'number' ? A - B : String(A).localeCompare(String(B)); return sort.dir === 'asc' ? c : -c })
    return r
  }, [rows, q, sort, filter, columns, searchKeys, filterKey])
  const pages = Math.max(1, Math.ceil(data.length / pageSize))
  useEffect(() => { if (page > pages) setPage(pages) }, [pages, page])
  const view = data.slice((page - 1) * pageSize, page * pageSize)
  const allOn = view.length > 0 && view.every((r) => sel.includes(r[rowKey]))
  const cycle = (k) => setSort((s) => (s.key !== k ? { key: k, dir: 'asc' } : s.dir === 'asc' ? { key: k, dir: 'desc' } : { key: null, dir: 'asc' }))
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput className="sm:max-w-xs" value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} placeholder="Search…" disabled={state !== 'ready'} />
        {filterOptions && <div className="sm:w-44"><DropSelect aria-label="Filter" value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1) }} options={[{ value: 'all', label: 'All' }, ...filterOptions]} /></div>}
        <div className="flex flex-1 items-center justify-end gap-2">{sel.length > 0 && <span className="text-sm text-slate-500">{sel.length} selected</span>}{typeof toolbar === 'function' ? toolbar(sel, () => setSel([])) : toolbar}</div>
      </div>
      <Table caption={caption}>
        <THead><tr>
          {selectable && <TH className="w-10"><Checkbox aria-label="Select all rows" checked={allOn} indeterminate={!allOn && view.some((r) => sel.includes(r[rowKey]))} onChange={(v) => setSel(v ? [...new Set([...sel, ...view.map((r) => r[rowKey])])] : sel.filter((s) => !view.some((r) => r[rowKey] === s)))} /></TH>}
          {columns.map((c) => <TH key={c.key} className={c.className} sort={sort.key === c.key ? sort.dir : undefined} onSort={c.sortable === false ? undefined : () => cycle(c.key)}>{c.header}</TH>)}
        </tr></THead>
        <tbody>
          {state === 'loading' && Array.from({ length: pageSize }, (_, i) => <TR key={i}>{selectable && <TD />}{columns.map((c) => <TD key={c.key}><Skeleton className="h-4 w-full max-w-32" /></TD>)}</TR>)}
          {state === 'ready' && view.map((r) => (
            <TR key={r[rowKey]} selected={sel.includes(r[rowKey])}>
              {selectable && <TD><Checkbox aria-label={`Select row ${r.name ?? r[rowKey]}`} checked={sel.includes(r[rowKey])} onChange={(v) => setSel(v ? [...sel, r[rowKey]] : sel.filter((s) => s !== r[rowKey]))} /></TD>}
              {columns.map((c) => <TD key={c.key} className={c.className}>{c.render ? c.render(r) : r[c.key]}</TD>)}
            </TR>
          ))}
        </tbody>
      </Table>
      {state === 'error' && <div className="rounded-xl border border-red-200 bg-danger-50"><EmptyState icon={AlertCircle} title="Couldn't load data" description="Something went wrong while fetching records." action={<Button variant="outline" leftIcon={RefreshCw} onClick={onRetry}>Retry</Button>} compact /></div>}
      {state === 'ready' && data.length === 0 && <div className="rounded-xl border border-dashed border-slate-300 bg-white"><EmptyState title={emptyTitle} description="Try adjusting your search or filters." action={<Button variant="outline" size="sm" onClick={() => { setQ(''); setFilter('all') }}>Clear filters</Button>} compact /></div>}
      {state === 'ready' && data.length > 0 && (
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="text-sm text-slate-500" aria-live="polite">Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, data.length)} of {data.length}</p>
          <Pagination label={`${caption || 'Table'} pagination`} page={page} pages={pages} onChange={setPage} />
        </div>
      )}
    </div>
  )
}

/* ───────── Code block ───────── */
export function CodeBlock({ code, language = 'jsx', title, className }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => { try { await navigator.clipboard.writeText(code) } catch { /* ignore */ } setCopied(true); setTimeout(() => setCopied(false), 1800) }
  const lines = code.split('\n')
  const tok = (line) => line.split(/(\/\/.*$|'[^']*'|"[^"]*"|\b(?:import|from|export|const|let|return|function|default|await|async)\b|<\/?[A-Za-z][\w.]*|\b\d+\b)/g).map((t, i) => {
    if (/^\/\//.test(t)) return <span key={i} className="text-[#8b9ab0]">{t}</span>
    if (/^['"]/.test(t)) return <span key={i} className="text-emerald-300">{t}</span>
    if (/^(import|from|export|const|let|return|function|default|await|async)$/.test(t)) return <span key={i} className="text-violet-300">{t}</span>
    if (/^</.test(t)) return <span key={i} className="text-sky-300">{t}</span>
    if (/^\d+$/.test(t)) return <span key={i} className="text-amber-300">{t}</span>
    return t
  })
  return (
    <figure className={cn('overflow-hidden rounded-xl bg-slate-900 text-sm shadow-xs', className)}>
      <figcaption className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-xs text-[#a3b1c6]">
        <span>{title || language}</span>
        <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 hover:bg-white/10 hover:text-white" aria-label="Copy code">{copied ? <><Check size={14} className="text-emerald-400" />Copied</> : <><Copy size={14} />Copy</>}</button>
      </figcaption>
      <pre className="scroll-thin overflow-x-auto p-4 font-mono text-[13px] leading-6 text-slate-100" tabIndex={0}><code>{lines.map((l, i) => <div key={i} className="flex"><span className="mr-4 w-5 shrink-0 select-none text-right text-[#8b9ab0]">{i + 1}</span><span className="whitespace-pre">{tok(l)}</span></div>)}</code></pre>
    </figure>
  )
}

/* ───────── Chat: Bubble, Message, MessageScroller ───────── */
export function Bubble({ own, children, time, status, className }) {
  return (
    <div className={cn('flex max-w-[80%] flex-col', own ? 'items-end self-end' : 'items-start self-start', className)}>
      <div className={cn('rounded-2xl px-4 py-2.5 text-sm leading-relaxed', own ? 'rounded-br-md bg-brand-600 text-white' : 'rounded-bl-md bg-slate-100 text-slate-900')}>{children}</div>
      {(time || status) && <span className="mt-1 flex items-center gap-1 px-1 text-xs text-slate-500">{time}{status === 'sending' && '· Sending…'}{status === 'sent' && <Check size={12} />}{status === 'failed' && <span className="text-danger-600">· Failed</span>}</span>}
    </div>
  )
}
export function TypingIndicator() {
  return <div className="flex w-fit items-center gap-1 rounded-2xl rounded-bl-md bg-slate-100 px-4 py-3" role="status" aria-label="Typing">{[0, 1, 2].map((i) => <motion.span key={i} className="h-1.5 w-1.5 rounded-full bg-slate-400" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }} />)}</div>
}
export function Message({ name, avatar, time, children, own, role }) {
  return (
    <div className={cn('flex gap-3', own && 'flex-row-reverse')}>
      <Avatar name={name} src={avatar} size="sm" />
      <div className={cn('flex min-w-0 max-w-[80%] flex-col', own && 'items-end')}>
        <div className="mb-1 flex items-center gap-2 text-xs"><span className="font-semibold text-slate-800">{name}</span>{role && <Badge variant="brand">{role}</Badge>}<span className="text-slate-500">{time}</span></div>
        <div className={cn('rounded-2xl px-4 py-2.5 text-sm leading-relaxed', own ? 'rounded-tr-md bg-brand-600 text-white' : 'rounded-tl-md bg-slate-100 text-slate-900')}>{children}</div>
      </div>
    </div>
  )
}
export function MessageScroller({ messages, onSend, className, placeholder = 'Write a message…', typing }) {
  const ref = useRef()
  const [text, setText] = useState('')
  const [atBottom, setAtBottom] = useState(true)
  useLayoutEffect(() => { if (atBottom) ref.current.scrollTop = ref.current.scrollHeight }, [messages, typing]) // eslint-disable-line
  const send = (e) => { e.preventDefault(); if (!text.trim()) return; onSend(text.trim()); setText(''); setAtBottom(true) }
  return (
    <div className={cn('relative flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white', className)}>
      <div ref={ref} onScroll={(e) => { const el = e.currentTarget; setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 40) }} role="log" aria-live="polite" aria-label="Conversation" tabIndex={0} className="scroll-thin flex flex-1 flex-col gap-4 overflow-y-auto p-4">
        {messages.map((m) => <Message key={m.id} {...m}>{m.text}</Message>)}
        {typing && <div className="flex gap-3"><Avatar name="Support Bot" size="sm" /><TypingIndicator /></div>}
      </div>
      <AnimatePresence>
        {!atBottom && <motion.button type="button" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} onClick={() => { ref.current.scrollTo({ top: ref.current.scrollHeight, behavior: 'smooth' }) }} className="absolute bottom-20 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1.5 text-xs font-medium text-white shadow-lg"><ArrowDownToLine size={14} />Jump to latest</motion.button>}
      </AnimatePresence>
      <form onSubmit={send} className="flex gap-2 border-t border-slate-200 p-3">
        <Input value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} aria-label="Message" className="min-w-0 flex-1" />
        <Button type="submit" disabled={!text.trim()} leftIcon={Send}>Send</Button>
      </form>
    </div>
  )
}

/* ───────── Trace (execution / request timeline) ───────── */
export function Trace({ steps }) {
  const total = Math.max(...steps.map((s) => s.start + s.duration))
  const icon = { ok: <CheckCircle2 size={16} className="text-success-600" />, error: <XCircle size={16} className="text-danger-600" />, pending: <Clock size={16} className="text-warning-600" /> }
  const bar = { ok: 'bg-brand-500', error: 'bg-danger-600', pending: 'bg-warning-600' }
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-500"><span>Span</span><span>{total} ms total</span></div>
      <ul>
        {steps.map((s, i) => (
          <li key={i} className="grid grid-cols-1 items-center gap-x-4 gap-y-1.5 border-b border-slate-100 px-4 py-2.5 last:border-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <div className="flex min-w-0 items-center gap-2" style={{ paddingLeft: (s.depth || 0) * 16 }}>{icon[s.status]}<span className="truncate font-mono text-xs text-slate-800">{s.name}</span></div>
            <div className="flex items-center gap-3"><div className="relative h-2 flex-1 rounded-full bg-slate-100"><motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: i * 0.05 }} style={{ left: `${(s.start / total) * 100}%`, width: `${Math.max(2, (s.duration / total) * 100)}%`, originX: 0 }} className={cn('absolute h-2 rounded-full', bar[s.status])} /></div><span className="w-14 text-right font-mono text-xs text-slate-500">{s.duration}ms</span></div>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ───────── Direction (LTR / RTL provider) ───────── */
export function Direction({ dir, children, className }) {
  return <div dir={dir} lang={dir === 'rtl' ? 'ar' : 'en'} className={className}>{children}</div>
}
