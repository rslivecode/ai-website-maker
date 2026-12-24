import { useRef, useState } from 'react'
import { Printer, Download, Send, CheckCircle2, Mail } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { Button, Badge } from '../ui/base.jsx'
import { Logo } from './common.jsx'
import { useToast } from '../ui/overlays.jsx'
import { moneyFixed as money } from '../lib/format.js'
import { fromIso, fmtShort } from '../lib/date.js'

/** Print only `el`: clones it into #print-root (so no parent overflow clips it), forces light theme, restores afterwards. */
export function printElement(el) {
  if (!el) return
  const dark = document.documentElement.classList.contains('dark')
  const root = document.createElement('div'); root.id = 'print-root'; const copy = el.cloneNode(true); copy.style.maxWidth = el.getBoundingClientRect().width + 'px'; copy.style.width = '100%'; root.appendChild(copy); document.body.appendChild(root)
  const done = () => { delete document.body.dataset.printing; root.remove(); if (dark) document.documentElement.classList.add('dark'); window.removeEventListener('afterprint', done) }
  document.documentElement.classList.remove('dark'); document.body.dataset.printing = '1'
  window.addEventListener('afterprint', done); setTimeout(() => window.print(), 60)
}
const fmtD = (iso) => { const d = fromIso(iso); return `${fmtShort(d)}, ${d.getFullYear()}` }
const statusMap = { paid: ['success', 'Paid'], due: ['warning', 'Due'], overdue: ['danger', 'Overdue'] }

/* ───────── Invoice ───────── */
export function Invoice({ data }) {
  const ref = useRef(); const toast = useToast()
  const [status, setStatus] = useState(data.status)
  const subtotal = data.items.reduce((s, i) => s + i.qty * i.rate, 0)
  const taxable = Math.max(0, subtotal - data.discount)
  const tax = taxable * data.taxRate / 100
  const total = taxable + tax
  const [variant, label] = statusMap[status]
  return (
    <div className="mx-auto max-w-4xl">
      <div className="no-print mb-4 flex flex-wrap items-center justify-end gap-2">
        {status !== 'paid' && <Button variant="outline" size="sm" leftIcon={CheckCircle2} onClick={() => { setStatus('paid'); toast({ title: 'Invoice marked as paid', variant: 'success' }) }}>Mark as paid</Button>}
        <Button variant="outline" size="sm" leftIcon={Send} onClick={() => toast({ title: 'Invoice sent', description: `Emailed to ${data.to.name}.`, variant: 'success' })}>Send</Button>
        <Button variant="outline" size="sm" leftIcon={Download} onClick={() => printElement(ref.current)}>Download PDF</Button>
        <Button size="sm" leftIcon={Printer} onClick={() => printElement(ref.current)}>Print</Button>
      </div>
      <article ref={ref} aria-label={`Invoice ${data.number}`} className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        <header className="flex flex-wrap items-start justify-between gap-6">
          <div><Logo name={data.from.name} /><address className="mt-4 text-sm not-italic leading-relaxed text-slate-600">{data.from.lines.map((l) => <span key={l} className="block">{l}</span>)}</address></div>
          <div className="sm:text-right"><h2 className="text-3xl font-bold tracking-tight">Invoice</h2><p className="mt-1 font-mono text-sm text-slate-500">{data.number}</p><Badge variant={variant} dot className="mt-3">{label}</Badge></div>
        </header>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Bill to</p><p className="mt-1 font-semibold">{data.to.name}</p><address className="text-sm not-italic leading-relaxed text-slate-600">{data.to.lines.map((l) => <span key={l} className="block">{l}</span>)}</address></div>
          <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Issued</p><p className="mt-1 font-medium">{fmtD(data.issued)}</p></div>
          <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Due</p><p className="mt-1 font-medium">{fmtD(data.due)}</p></div>
        </div>
        <div className="mt-8">
          <table className="w-full text-sm">
            <caption className="sr-only">Invoice line items</caption>
            <thead><tr className="border-y border-slate-200 bg-slate-100 text-left text-xs font-semibold [&>th]:font-semibold uppercase tracking-wide text-slate-500"><th scope="col" className="px-3 py-2.5">Description</th><th scope="col" className="hidden px-3 py-2.5 text-right sm:table-cell">Qty</th><th scope="col" className="hidden px-3 py-2.5 text-right sm:table-cell">Rate</th><th scope="col" className="px-3 py-2.5 text-right">Amount</th></tr></thead>
            <tbody>{data.items.map((i) => (
              <tr key={i.id} className="border-b border-slate-100"><td className="px-3 py-3"><p className="font-medium">{i.desc}</p><p className="text-xs text-slate-500">{i.note}</p><p className="mt-0.5 text-xs tabular-nums text-slate-600 sm:hidden">{i.qty} × {money(i.rate)}</p></td><td className="hidden px-3 py-3 text-right align-top tabular-nums sm:table-cell">{i.qty}</td><td className="hidden px-3 py-3 text-right align-top tabular-nums sm:table-cell">{money(i.rate)}</td><td className="px-3 py-3 text-right align-top font-medium tabular-nums">{money(i.qty * i.rate)}</td></tr>
            ))}</tbody>
          </table>
        </div>
        <div className="mt-6 flex justify-end">
          <dl className="w-full max-w-xs space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-slate-600">Subtotal</dt><dd className="tabular-nums">{money(subtotal)}</dd></div>
            {data.discount > 0 && <div className="flex justify-between"><dt className="text-slate-600">Discount</dt><dd className="tabular-nums text-success-700">−{money(data.discount)}</dd></div>}
            <div className="flex justify-between"><dt className="text-slate-600">Tax ({data.taxRate}%)</dt><dd className="tabular-nums">{money(tax)}</dd></div>
            <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold"><dt>Total</dt><dd className="tabular-nums">{money(total)}</dd></div>
            {status === 'paid' && <div className="flex justify-between text-success-700"><dt>Paid</dt><dd className="tabular-nums">−{money(total)}</dd></div>}
            <div className={cn('flex justify-between rounded-lg px-3 py-2.5 text-base font-bold', status === 'paid' ? 'bg-success-50 text-success-700' : 'bg-brand-50 text-brand-700')}><dt>Balance due</dt><dd className="tabular-nums">{money(status === 'paid' ? 0 : total)}</dd></div>
          </dl>
        </div>
        <footer className="mt-10 grid gap-6 border-t border-slate-200 pt-6 text-sm sm:grid-cols-2">
          <div><p className="font-semibold">Notes</p><p className="mt-1 leading-relaxed text-slate-600">{data.notes}</p></div>
          <div><p className="font-semibold">Payment details</p><ul className="mt-1 space-y-0.5 text-slate-600">{data.bank.map((b) => <li key={b}>{b}</li>)}</ul></div>
        </footer>
      </article>
    </div>
  )
}

/* ───────── Thermal receipt (POS) ───────── */
const bars = (seed) => { let h = 7; return Array.from({ length: 46 }, (_, i) => { h = (h * 31 + seed.charCodeAt(i % seed.length) + i) % 97; return 1 + (h % 3) }) }
function Barcode({ value }) {
  const b = bars(value); let x = 0
  return (
    <svg role="img" aria-label={`Barcode ${value}`} viewBox={`0 0 ${b.reduce((s, w) => s + w + 1, 0)} 32`} className="h-10 w-full" preserveAspectRatio="none">
      {b.map((w, i) => { const r = <rect key={i} x={x} y="0" width={w} height="32" fill="currentColor" />; x += w + 1; return i % 2 === 0 ? r : null })}
    </svg>
  )
}
const Dash = () => <div aria-hidden className="my-2 border-t border-dashed border-slate-400" />
export function Receipt({ data }) {
  const ref = useRef(); const toast = useToast()
  const subtotal = data.items.reduce((s, i) => s + i.qty * i.price, 0)
  const tax = (subtotal - data.discount) * data.taxRate / 100
  const total = subtotal - data.discount + tax
  const change = Math.max(0, data.tendered - total)
  const Row = ({ l, r, bold }) => <div className={cn('flex justify-between gap-3', bold && 'text-base font-bold')}><span>{l}</span><span className="tabular-nums">{r}</span></div>
  return (
    <div className="mx-auto w-full max-w-[22rem]">
      <div className="no-print mb-3 flex justify-center gap-2">
        <Button size="sm" leftIcon={Printer} onClick={() => printElement(ref.current)}>Print receipt</Button>
        <Button size="sm" variant="outline" leftIcon={Mail} onClick={() => toast({ title: 'Receipt emailed', variant: 'success' })}>Email</Button>
      </div>
      <article ref={ref} aria-label={`Receipt ${data.order}`} className="rounded-sm border border-slate-200 bg-white px-5 py-6 font-mono text-[13px] leading-5 text-slate-800 shadow-md [background-image:radial-gradient(circle_at_6px_100%,transparent_5px,var(--surface)_5.5px)] [background-size:12px_8px] [background-repeat:repeat-x] [background-position:bottom] pb-8">
        <div className="text-center"><p className="text-base font-bold uppercase tracking-wide">{data.store}</p><p>{data.address}</p><p>Tel {data.phone}</p></div>
        <Dash />
        <div className="grid grid-cols-2 gap-x-3 text-xs"><span>Order {data.order}</span><span className="text-right">{data.date}</span><span>Cashier: {data.cashier}</span><span className="text-right">{data.register}</span></div>
        <Dash />
        <ul>{data.items.map((i) => <li key={i.name} className="mb-1"><div className="flex justify-between gap-3"><span className="min-w-0 break-words">{i.name}</span><span className="tabular-nums">{money(i.qty * i.price)}</span></div><div className="text-xs text-slate-500">{i.qty} × {money(i.price)}</div></li>)}</ul>
        <Dash />
        <Row l="Subtotal" r={money(subtotal)} />
        {data.discount > 0 && <Row l="Discount" r={`−${money(data.discount)}`} />}
        <Row l={`Tax (${data.taxRate}%)`} r={money(tax)} />
        <Dash />
        <Row l="TOTAL" r={money(total)} bold />
        <Dash />
        <Row l={data.method} r={money(data.tendered)} />
        <Row l="Change" r={money(change)} />
        <Dash />
        <div className="mt-3 text-center text-xs"><p className="font-bold uppercase">Thank you for shopping!</p><p>Returns accepted within 14 days with receipt.</p><div className="mt-3 text-slate-900"><Barcode value={data.order} /></div><p className="mt-1 tracking-[0.3em]">{data.order.replace('#', '')}</p></div>
      </article>
    </div>
  )
}
