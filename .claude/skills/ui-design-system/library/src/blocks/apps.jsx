import { useState, useMemo, useRef } from 'react'
import { Minus, Plus, CheckCircle2, Smartphone, Wifi, Users, Leaf, Flame, Printer, CreditCard, Banknote, Utensils, Check } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { Button, Badge, Avatar, Placeholder, Separator } from '../ui/base.jsx'
import { Field, Input, Textarea, DropSelect, SearchInput } from '../ui/forms.jsx'
import { Stepper } from '../ui/flow.jsx'
import { useToast } from '../ui/overlays.jsx'
import { money, LOCALE } from '../lib/format.js'
import { printElement } from './documents.jsx'
import { radioKeys, radioTabIndex } from '../lib/hooks.js'

const Qty = ({ q, set, name }) => (
  <div className="inline-flex items-center overflow-hidden rounded-md border border-slate-300">
    <button type="button" aria-label={`Decrease ${name}`} onClick={() => set(q - 1)} className="flex h-7 w-7 items-center justify-center hover:bg-slate-100"><Minus size={14} /></button>
    <span className="w-7 text-center text-sm tabular-nums" aria-live="polite">{q}</span>
    <button type="button" aria-label={`Increase ${name}`} onClick={() => set(q + 1)} className="flex h-7 w-7 items-center justify-center hover:bg-slate-100"><Plus size={14} /></button>
  </div>
)
const useCart = () => {
  const [cart, setCart] = useState({})
  const set = (id, n) => setCart((c) => { const x = { ...c }; if (n <= 0) delete x[id]; else x[id] = n; return x })
  const add = (id) => setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }))
  return [cart, set, () => setCart({}), add]
}

/* ═════════ POS screen ═════════ */
const posItems = [
  { id: 'p1', name: 'Espresso', price: 3, cat: 'Drinks' }, { id: 'p2', name: 'Cappuccino', price: 4.5, cat: 'Drinks' }, { id: 'p3', name: 'Iced latte', price: 5, cat: 'Drinks' },
  { id: 'p4', name: 'Croissant', price: 3.5, cat: 'Bakery' }, { id: 'p5', name: 'Blueberry muffin', price: 3.75, cat: 'Bakery' }, { id: 'p6', name: 'Sourdough loaf', price: 6.5, cat: 'Bakery' },
  { id: 'p7', name: 'Chicken sandwich', price: 8.5, cat: 'Food' }, { id: 'p8', name: 'Caesar salad', price: 9, cat: 'Food' }, { id: 'p9', name: 'Tomato soup', price: 6, cat: 'Food' },
  { id: 'p10', name: 'Bottled water', price: 1.5, cat: 'Drinks' }, { id: 'p11', name: 'Cheesecake', price: 5.5, cat: 'Bakery' }, { id: 'p12', name: 'Granola bar', price: 2, cat: 'Food' },
]
export function POSScreen() {
  const toast = useToast()
  const [cat, setCat] = useState('All'); const [q, setQ] = useState(''); const [cart, set, clear, add] = useCart()
  const [disc, setDisc] = useState(0); const [pay, setPay] = useState('cash'); const [tendered, setTendered] = useState('')
  const list = posItems.filter((p) => (cat === 'All' || p.cat === cat) && p.name.toLowerCase().includes(q.toLowerCase()))
  const lines = Object.entries(cart).map(([id, n]) => ({ ...posItems.find((p) => p.id === id), n }))
  const sub = lines.reduce((s, l) => s + l.price * l.n, 0); const dAmt = sub * disc / 100; const tax = (sub - dAmt) * 0.08; const total = sub - dAmt + tax
  const paid = pay === 'cash' ? Number(tendered) || 0 : total; const change = Math.max(0, paid - total); const ok = lines.length > 0 && paid >= total - 0.001
  const charge = () => { toast({ title: 'Payment received', description: `${money(total)} via ${pay}${pay === 'cash' ? ` · change ${money(change)}` : ''}`, variant: 'success' }); clear(); setTendered(''); setDisc(0) }
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
      <section aria-label="Products" className="min-w-0">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <SearchInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search items or scan barcode…" className="w-full min-w-0 sm:w-auto sm:flex-1" aria-label="Search items" />
          <div role="group" aria-label="Category" className="flex gap-1 overflow-x-auto">{['All', 'Drinks', 'Bakery', 'Food'].map((c) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={cn('h-9 shrink-0 rounded-md px-3 text-sm font-medium', cat === c ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200')}>{c}</button>)}</div>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {list.map((p, i) => (
            <li key={p.id}><button type="button" onClick={() => add(p.id)} aria-label={`Add ${p.name}, ${money(p.price)}`} className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition hover:border-brand-600 hover:shadow-md">
              <Placeholder i={i} className="h-20" text={p.name[0]} /><div className="p-2.5"><p className="truncate text-sm font-medium">{p.name}</p><p className="text-sm font-semibold text-brand-700">{money(p.price)}</p></div></button></li>
          ))}
          {!list.length && <li className="col-span-full py-10 text-center text-sm text-slate-500">No items match.</li>}
        </ul>
      </section>
      <aside aria-label="Current order" className="flex flex-col rounded-xl border border-slate-200 bg-white lg:max-h-[40rem]">
        <div className="flex items-center justify-between border-b border-slate-200 p-3"><h3 className="font-semibold">Order #A-10483</h3>{lines.length > 0 && <Button variant="ghost" size="sm" onClick={clear}>Clear</Button>}</div>
        <ul className="scroll-thin min-h-[8rem] flex-1 divide-y divide-slate-100 overflow-auto">
          {!lines.length && <li className="p-6 text-center text-sm text-slate-500">Tap an item to add it.</li>}
          {lines.map((l) => <li key={l.id} className="flex items-center gap-2 p-3"><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{l.name}</p><p className="text-xs text-slate-500">{money(l.price)} each</p></div><Qty q={l.n} set={(n) => set(l.id, n)} name={l.name} /><span className="w-14 text-right text-sm font-medium tabular-nums">{money(l.price * l.n)}</span></li>)}
        </ul>
        <div className="space-y-2 border-t border-slate-200 p-3 text-sm">
          <div className="flex items-center justify-between"><span className="text-slate-600">Discount</span><div className="flex gap-1" role="group" aria-label="Discount">{[0, 5, 10, 20].map((d) => <button key={d} type="button" aria-pressed={disc === d} onClick={() => setDisc(d)} className={cn('h-7 rounded-md px-2 text-xs font-medium', disc === d ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200')}>{d}%</button>)}</div></div>
          <div className="flex justify-between"><span className="text-slate-600">Subtotal</span><span className="tabular-nums">{money(sub)}</span></div>
          {disc > 0 && <div className="flex justify-between"><span className="text-slate-600">Discount ({disc}%)</span><span className="tabular-nums text-success-700">−{money(dAmt)}</span></div>}
          <div className="flex justify-between"><span className="text-slate-600">Tax (8%)</span><span className="tabular-nums">{money(tax)}</span></div>
          <div className="flex justify-between text-lg font-bold"><span>Total</span><span className="tabular-nums">{money(total)}</span></div>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Payment method" onKeyDown={radioKeys}>{[['cash', 'Cash', Banknote], ['card', 'Card', CreditCard]].map(([v, l, I], i, all) => <button key={v} type="button" role="radio" aria-checked={pay === v} tabIndex={radioTabIndex(i, all.findIndex(([x]) => x === pay))} onClick={() => setPay(v)} className={cn('flex h-10 items-center justify-center gap-2 rounded-md border text-sm font-medium', pay === v ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-300 hover:bg-slate-50')}><I size={16} aria-hidden />{l}</button>)}</div>
          {pay === 'cash' && <div className="flex items-center gap-2"><Input aria-label="Cash tendered" inputMode="decimal" placeholder="Cash received" value={tendered} onChange={(e) => setTendered(e.target.value.replace(/[^\d.]/g, ''))} /><Button variant="outline" size="sm" onClick={() => setTendered(String(Math.ceil(total)))}>Exact</Button></div>}
          {pay === 'cash' && tendered && <p className={cn('text-xs', paid >= total ? 'text-success-700' : 'text-danger-600')} role="status">{paid >= total ? `Change due: ${money(change)}` : `Short by ${money(total - paid)}`}</p>}
          <Button className="w-full" size="lg" disabled={!ok} onClick={charge}>Charge {money(total)}</Button>
        </div>
      </aside>
    </div>
  )
}

/* ═════════ Restaurant menu with order ═════════ */
const dishes = [
  { id: 'd1', name: 'Margherita pizza', desc: 'San Marzano tomato, fior di latte, basil.', price: 12, cat: 'Mains', veg: true },
  { id: 'd2', name: 'Spicy arrabbiata', desc: 'Penne, chili, garlic, plum tomato.', price: 13, cat: 'Mains', veg: true, hot: true },
  { id: 'd3', name: 'Grilled salmon', desc: 'Lemon butter, asparagus, new potatoes.', price: 22, cat: 'Mains' },
  { id: 'd4', name: 'Burrata & tomato', desc: 'Heirloom tomato, basil oil, sea salt.', price: 11, cat: 'Starters', veg: true },
  { id: 'd5', name: 'Crispy calamari', desc: 'Lemon aioli, pickled chili.', price: 10, cat: 'Starters', hot: true },
  { id: 'd6', name: 'Tiramisu', desc: 'Espresso-soaked sponge, mascarpone.', price: 7, cat: 'Desserts', veg: true },
  { id: 'd7', name: 'Lemon sorbet', desc: 'Sicilian lemon, mint.', price: 5, cat: 'Desserts', veg: true },
  { id: 'd8', name: 'Fresh lemonade', desc: 'House-made, still or sparkling.', price: 4, cat: 'Drinks', veg: true },
]
export function RestaurantMenu() {
  const toast = useToast()
  const [cat, setCat] = useState('Starters'); const [veg, setVeg] = useState(false); const [cart, set, clear] = useCart()
  const cats = ['Starters', 'Mains', 'Desserts', 'Drinks']
  const lines = Object.entries(cart).map(([id, n]) => ({ ...dishes.find((d) => d.id === id), n })); const total = lines.reduce((s, l) => s + l.price * l.n, 0); const count = lines.reduce((s, l) => s + l.n, 0)
  const shown = dishes.filter((d) => d.cat === cat && (!veg || d.veg))
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label="Menu categories" className="flex gap-1 overflow-x-auto">{cats.map((c) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={cn('h-9 shrink-0 rounded-full px-4 text-sm font-medium', cat === c ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200')}>{c}</button>)}</div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={veg} onChange={(e) => setVeg(e.target.checked)} className="h-4 w-4 accent-[var(--color-brand-600)]" />Vegetarian only</label>
        </div>
        <ul className="mt-4 space-y-3">
          {shown.map((d, i) => (
            <li key={d.id} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-3">
              <Placeholder i={i + 2} className="h-20 w-20 shrink-0 rounded-lg" text={d.name[0]} />
              <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h4 className="font-semibold">{d.name}</h4>{d.veg && <Badge variant="success"><Leaf size={12} aria-hidden />Veg</Badge>}{d.hot && <Badge variant="danger"><Flame size={12} aria-hidden />Spicy</Badge>}</div><p className="mt-0.5 text-sm text-slate-600">{d.desc}</p><p className="mt-1 font-semibold">{money(d.price)}</p></div>
              <div className="self-end">{cart[d.id] ? <Qty q={cart[d.id]} set={(n) => set(d.id, n)} name={d.name} /> : <Button size="sm" variant="outline" leftIcon={Plus} onClick={() => set(d.id, 1)} aria-label={`Add ${d.name}`}>Add</Button>}</div>
            </li>
          ))}
          {!shown.length && <li className="py-8 text-center text-sm text-slate-500">No vegetarian options in this category.</li>}
        </ul>
      </div>
      <aside aria-label="Your order" className="h-fit rounded-xl border border-slate-200 bg-white p-4 lg:sticky lg:top-4">
        <h3 className="flex items-center gap-2 font-semibold"><Utensils size={16} aria-hidden />Your order {count > 0 && <Badge variant="brand">{count}</Badge>}</h3>
        {!lines.length ? <p className="py-6 text-center text-sm text-slate-500">Your order is empty.</p> : <ul className="mt-3 space-y-2 text-sm">{lines.map((l) => <li key={l.id} className="flex justify-between gap-2"><span>{l.n} × {l.name}</span><span className="tabular-nums">{money(l.price * l.n)}</span></li>)}</ul>}
        <Separator className="my-3" />
        <div className="flex justify-between font-bold"><span>Total</span><span className="tabular-nums">{money(total)}</span></div>
        <Button className="mt-3 w-full" disabled={!count} onClick={() => { toast({ title: 'Order sent to the kitchen', variant: 'success' }); clear() }}>Place order</Button>
      </aside>
    </div>
  )
}

/* ═════════ Reservation ═════════ */
const slots = ['17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00']
const taken = ['18:30', '19:30']
const t12 = (t) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}` }
export function ReservationForm() {
  const d = new Date(); const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  const [f, setF] = useState({ date: today, guests: 2, time: '', name: '', phone: '', note: '' }); const [err, setErr] = useState({}); const [done, setDone] = useState(false)
  const submit = (e) => { e.preventDefault(); const x = {}; if (!f.time) x.time = 'Choose a time.'; if (!f.name.trim()) x.name = 'Enter your name.'; if (!/^[\d\s()+-]{7,}$/.test(f.phone)) x.phone = 'Enter a valid phone number.'; setErr(x); if (!Object.keys(x).length) setDone(true) }
  if (done) return <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center"><CheckCircle2 className="mx-auto text-success-600" size={44} /><h3 className="mt-3 text-lg font-semibold">Table reserved</h3><p className="mt-1 text-sm text-slate-600">{f.name}, we’ve booked a table for {f.guests} on {f.date} at {t12(f.time)}.</p><Button variant="outline" className="mt-5" onClick={() => { setDone(false); setF((f) => ({ ...f, time: '' })) }}>Make another booking</Button></div>
  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-xl space-y-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date"><Input type="date" min={today} value={f.date} onChange={(e) => setF((f) => ({ ...f, date: e.target.value }))} /></Field>
        <Field label="Guests"><div className="flex h-10 items-center justify-between rounded-md border border-slate-300 px-1"><button type="button" aria-label="Fewer guests" disabled={f.guests <= 1} onClick={() => setF((f) => ({ ...f, guests: f.guests - 1 }))} className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-slate-100 disabled:opacity-40"><Minus size={16} /></button><span className="flex items-center gap-1.5 text-sm font-medium" aria-live="polite"><Users size={16} aria-hidden />{f.guests} {f.guests === 1 ? 'guest' : 'guests'}</span><button type="button" aria-label="More guests" disabled={f.guests >= 12} onClick={() => setF((f) => ({ ...f, guests: f.guests + 1 }))} className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-slate-100 disabled:opacity-40"><Plus size={16} /></button></div></Field>
      </div>
      <fieldset><legend className="mb-2 text-sm font-medium">Time</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Time slot" onKeyDown={radioKeys}>{slots.map((s, i) => { const off = taken.includes(s); return <button key={s} type="button" role="radio" aria-checked={f.time === s} tabIndex={radioTabIndex(i, slots.indexOf(f.time), slots.findIndex((x) => !taken.includes(x)))} aria-label={off ? `${t12(s)}, unavailable` : t12(s)} disabled={off} onClick={() => { setF((f) => ({ ...f, time: s })); setErr({ ...err, time: undefined }) }} className={cn('h-10 rounded-md border text-sm font-medium', off ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400 line-through' : f.time === s ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 hover:bg-slate-50')}>{t12(s)}</button> })}</div>
        {err.time && <p role="alert" className="mt-1.5 text-sm text-danger-600">{err.time}</p>}
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Name" required error={err.name}><Input value={f.name} invalid={!!err.name} onChange={(e) => setF((f) => ({ ...f, name: e.target.value }))} /></Field><Field label="Phone" required error={err.phone}><Input type="tel" value={f.phone} invalid={!!err.phone} onChange={(e) => setF((f) => ({ ...f, phone: e.target.value }))} /></Field></div>
      <Field label="Special requests" hint="Allergies, high chair, celebration…"><Textarea rows={2} value={f.note} onChange={(e) => setF((f) => ({ ...f, note: e.target.value }))} /></Field>
      <Button type="submit" className="w-full" size="lg">Reserve table</Button>
    </form>
  )
}

/* ═════════ Attendance sheet ═════════ */
const roster = ['Aarav Mehta', 'Bianca Rossi', 'Chen Wei', 'Diya Kapoor', 'Elena Petrova', 'Farid Hassan', 'Grace Okoye', 'Hiro Tanaka', 'Isla Murphy', 'Jamal Brown'].map((name, i) => ({ id: i + 1, name, roll: i + 1 }))
const ST = { P: ['Present', 'bg-success-600 text-white border-success-600'], L: ['Late', 'bg-warning-600 text-white border-warning-600'], A: ['Absent', 'bg-danger-600 text-white border-danger-600'] }
export function AttendanceSheet() {
  const toast = useToast()
  const all = () => Object.fromEntries(roster.map((s) => [s.id, 'P']))
  const [mark, setMark] = useState(all); const [q, setQ] = useState(''); const [saved, setSaved] = useState(false)
  const set = (id, v) => { setMark((m) => ({ ...m, [id]: v })); setSaved(false) }
  const counts = useMemo(() => Object.values(mark).reduce((a, v) => ({ ...a, [v]: a[v] + 1 }), { P: 0, A: 0, L: 0 }), [mark])
  const pct = Math.round(((counts.P + counts.L) / roster.length) * 100)
  const rows = roster.filter((s) => s.name.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 p-4">
        <div className="mr-auto"><h3 className="font-semibold">Class 8-B · Mathematics</h3><p className="text-sm text-slate-500">{new Date().toLocaleDateString(LOCALE, { weekday: 'long', month: 'long', day: 'numeric' })}</p></div>
        <SearchInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find student…" aria-label="Find student" className="w-48" />
        <Button variant="outline" size="sm" onClick={() => { setMark(all()); setSaved(false) }}>Mark all present</Button>
      </div>
      <div className="grid grid-cols-2 gap-px border-b border-slate-200 bg-slate-200 sm:grid-cols-4">{[['Present', counts.P, 'text-success-700'], ['Late', counts.L, 'text-warning-700'], ['Absent', counts.A, 'text-danger-700'], ['Attendance', pct + '%', 'text-slate-900']].map(([l, n, c]) => <div key={l} className="bg-white p-3 text-center"><p className={cn('text-xl font-bold tabular-nums', c)}>{n}</p><p className="text-xs text-slate-500">{l}</p></div>)}</div>
      <ul className="divide-y divide-slate-100">
        {rows.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5">
            <span className="w-6 text-sm tabular-nums text-slate-500">{s.roll}</span><Avatar name={s.name} size="sm" /><span className="min-w-0 flex-1 truncate text-sm font-medium">{s.name}</span>
            <div role="radiogroup" aria-label={`Attendance for ${s.name}`} onKeyDown={radioKeys} className="flex gap-1">{Object.entries(ST).map(([k, [l, on]], i, all) => <button key={k} type="button" role="radio" aria-checked={mark[s.id] === k} tabIndex={radioTabIndex(i, all.findIndex(([x]) => x === mark[s.id]))} aria-label={l} title={l} onClick={() => set(s.id, k)} className={cn('h-8 w-9 rounded-md border text-xs font-semibold', mark[s.id] === k ? on : 'border-slate-300 text-slate-600 hover:bg-slate-100')}>{k}</button>)}</div>
          </li>
        ))}
        {!rows.length && <li className="p-6 text-center text-sm text-slate-500">No students match.</li>}
      </ul>
      <div className="flex items-center justify-between gap-3 border-t border-slate-200 p-4"><p className="text-sm text-slate-500" role="status">{saved ? 'Saved.' : 'Unsaved changes'}</p><Button onClick={() => { setSaved(true); toast({ title: 'Attendance saved', description: `${counts.P} present, ${counts.L} late, ${counts.A} absent.`, variant: 'success' }) }}>Save attendance</Button></div>
    </div>
  )
}

/* ═════════ Class routine ═════════ */
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const times = ['08:30 – 09:15', '09:15 – 10:00', '10:00 – 10:45', null, '11:15 – 12:00', '12:00 – 12:45']
const subj = { Math: 'brand', English: 'success', Science: 'sky', History: 'warning', Art: 'danger', PE: 'success', CS: 'brand' }
const tone = { brand: 'bg-brand-50 text-brand-700 border-brand-600', success: 'bg-success-50 text-success-700 border-success-600', sky: 'bg-sky-50 text-sky-700 border-sky-500', warning: 'bg-warning-50 text-warning-700 border-warning-600', danger: 'bg-danger-50 text-danger-700 border-danger-600' }
const grid = { Mon: ['Math', 'English', 'Science', 'History', 'Art'], Tue: ['Science', 'Math', 'CS', 'English', 'PE'], Wed: ['English', 'History', 'Math', 'Science', 'CS'], Thu: ['Math', 'Art', 'English', 'PE', 'Science'], Fri: ['History', 'Science', 'Math', 'CS', 'English'] }
const teachers = { Math: 'Mr. Rao', English: 'Ms. Clarke', Science: 'Dr. Iyer', History: 'Mr. Dube', Art: 'Ms. Lopez', PE: 'Coach Kim', CS: 'Ms. Ali' }
export function ClassRoutine() {
  const todayIdx = Math.min(Math.max(new Date().getDay() - 1, 0), 4); const [sel, setSel] = useState(null); const ref = useRef()
  return (
    <div ref={ref} className="rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 p-4"><div><h3 className="font-semibold">Class 8-B · Weekly routine</h3><p className="text-sm text-slate-500">Term 2 · Room 204</p></div><Button variant="outline" size="sm" className="no-print" leftIcon={Printer} onClick={() => printElement(ref.current)}>Print</Button></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[40rem] border-collapse text-sm">
        <caption className="sr-only">Weekly class routine</caption>
        <thead><tr><th scope="col" className="w-28 border-b border-slate-200 p-3 text-left text-xs font-semibold text-slate-500">Period</th>{days.map((d, i) => <th key={d} scope="col" className={cn('border-b border-l border-slate-200 p-3 text-center font-semibold', i === todayIdx && 'bg-brand-50 text-brand-700')}>{d}{i === todayIdx && <span className="ml-1 text-[10px] font-medium uppercase">today</span>}</th>)}</tr></thead>
        <tbody>{times.map((t, r) => t === null
          ? <tr key="b"><th scope="row" className="border-b border-slate-200 bg-slate-50 p-2 text-left text-xs font-medium text-slate-500">10:45 – 11:15</th><td colSpan={5} className="border-b border-l border-slate-200 bg-slate-50 p-2 text-center text-xs font-medium uppercase tracking-widest text-slate-500">Break</td></tr>
          : (() => { const idx = r > 3 ? r - 1 : r; return <tr key={r}><th scope="row" className="border-b border-slate-200 p-3 text-left text-xs font-medium text-slate-600"><span className="block">Period {idx + 1}</span><span className="font-normal text-slate-500">{t}</span></th>
            {days.map((d, c) => { const s = grid[d][idx]; const on = sel && sel.d === d && sel.idx === idx; return <td key={d} className={cn('border-b border-l border-slate-200 p-1.5', c === todayIdx && 'bg-brand-50/40')}><button type="button" aria-pressed={!!on} onClick={() => setSel(on ? null : { d, idx, s, t })} className={cn('block w-full rounded-md border-l-[3px] px-2 py-2 text-left font-medium transition', tone[subj[s]], on && 'ring-2 ring-slate-900')}>{s}<span className="block text-xs font-normal opacity-75">{teachers[s]}</span></button></td> })}</tr> })())}</tbody>
      </table></div>
      <p className="border-t border-slate-200 p-3 text-sm text-slate-600" role="status">{sel ? <><strong>{sel.s}</strong> with {teachers[sel.s]} · {sel.d}, {sel.t}</> : 'Select a class to see details.'}</p>
    </div>
  )
}

/* ═════════ Mobile recharge flow ═════════ */
const ops = ['Aurora Mobile', 'Bluewave', 'Citrus Telecom']
const plans = [
  { id: 'a', price: 5, data: '1.5 GB', days: 7, calls: 'Unlimited calls' }, { id: 'b', price: 10, data: '5 GB', days: 28, calls: '300 min' },
  { id: 'c', price: 15, data: '12 GB', days: 28, calls: 'Unlimited calls', pop: true }, { id: 'd', price: 25, data: '30 GB', days: 56, calls: 'Unlimited calls' },
]
export function RechargeFlow() {
  const toast = useToast()
  const [step, setStep] = useState(0); const [op, setOp] = useState(ops[0]); const [num, setNum] = useState(''); const [plan, setPlan] = useState(null); const [err, setErr] = useState(''); const [done, setDone] = useState(false)
  const p = plans.find((x) => x.id === plan); const digits = num.replace(/\D/g, '')
  const next = () => {
    if (step === 0 && digits.length < 10) return setErr('Enter a valid 10-digit mobile number.')
    if (step === 1 && !p) return setErr('Choose a plan to continue.')
    setErr(''); if (step === 2) { setDone(true); toast({ title: 'Recharge successful', variant: 'success' }); return } setStep(step + 1)
  }
  if (done) return <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center"><CheckCircle2 className="mx-auto text-success-600" size={48} /><h3 className="mt-3 text-lg font-semibold">Recharge successful</h3><p className="mt-1 text-sm text-slate-600">{money(p.price)} added to {num} ({op}).</p><p className="mt-1 font-mono text-xs text-slate-500">Txn RC{digits.slice(-4)}8841</p><Button className="mt-5" variant="outline" onClick={() => { setDone(false); setStep(0); setPlan(null); setNum('') }}>New recharge</Button></div>
  return (
    <div className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <Stepper steps={[{ title: 'Number', icon: Smartphone }, { title: 'Plan', icon: Wifi }, { title: 'Confirm', icon: Check }]} current={step} onStepClick={(i) => i < step && setStep(i)} />
      <div className="mt-6 min-h-[16rem]">
        {step === 0 && <div className="space-y-4"><Field label="Operator"><DropSelect value={op} onChange={(e) => setOp(e.target.value)} options={ops.map((o) => ({ value: o, label: o }))} /></Field><Field label="Mobile number" required error={err} hint="We’ll never share your number."><Input type="tel" inputMode="numeric" autoFocus placeholder="98765 43210" value={num} invalid={!!err} onChange={(e) => { setNum(e.target.value.replace(/[^\d\s]/g, '').slice(0, 11)); setErr('') }} /></Field></div>}
        {step === 1 && <div><div role="radiogroup" aria-label="Recharge plans" onKeyDown={radioKeys} className="grid gap-3 sm:grid-cols-2">{plans.map((x, i) => <button key={x.id} type="button" role="radio" aria-checked={plan === x.id} tabIndex={radioTabIndex(i, plans.findIndex((p) => p.id === plan))} onClick={() => { setPlan(x.id); setErr('') }} className={cn('relative rounded-xl border p-4 text-left transition', plan === x.id ? 'border-brand-600 bg-brand-50 ring-1 ring-brand-600' : 'border-slate-200 hover:border-slate-300')}>{x.pop && <Badge variant="brand" className="absolute -top-3 right-3">Popular</Badge>}<p className="text-2xl font-bold">{money(x.price)}</p><p className="mt-1 text-sm font-medium">{x.data} · {x.days} days</p><p className="text-xs text-slate-500">{x.calls}</p></button>)}</div>{err && <p role="alert" className="mt-3 text-sm text-danger-600">{err}</p>}</div>}
        {step === 2 && <dl className="space-y-3 text-sm">{[['Operator', op], ['Mobile number', num], ['Plan', `${p.data} · ${p.days} days`], ['Amount', money(p.price)], ['Fee', 'Free']].map(([k, v]) => <div key={k} className="flex justify-between border-b border-slate-100 pb-2"><dt className="text-slate-600">{k}</dt><dd className="font-medium">{v}</dd></div>)}<div className="flex justify-between pt-1 text-base font-bold"><dt>You pay</dt><dd>{money(p.price)}</dd></div></dl>}
      </div>
      <div className="mt-4 flex justify-between"><Button variant="outline" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button><Button onClick={next}>{step === 2 ? `Pay ${money(p.price)}` : 'Continue'}</Button></div>
    </div>
  )
}
