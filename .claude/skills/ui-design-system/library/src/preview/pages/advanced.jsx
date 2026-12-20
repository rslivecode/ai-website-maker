import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, Bell, Send, Search, Paperclip, Smile, Mail, User, Building2, CreditCard, ChevronRight, Trash2, CheckCheck, Plus } from 'lucide-react'
import { Stage, Grid, demoUpload } from '../kit.jsx'
import { Button, Badge, Avatar, Card, EmptyState, Progress, Alert, Item } from '../../ui/base.jsx'
import { Field, Input, DropSelect, Combobox, RadioGroup, Checkbox, FileUpload, SearchInput } from '../../ui/forms.jsx'
import { Bubble, DataTable, TypingIndicator } from '../../ui/data.jsx'
import { Popover, useToast } from '../../ui/overlays.jsx'
import { cn } from '../../lib/cn.js'
import { userCols } from './data-display.jsx'
import { people } from '../../data/sample.js'
import { CheckCircle } from '../../ui/base.jsx'

/* ───── Multi-step form ───── */
function MultiStep() {
  const steps = [{ t: 'Account', i: User }, { t: 'Company', i: Building2 }, { t: 'Plan', i: CreditCard }, { t: 'Done', i: Check }]
  const [s, setS] = useState(0)
  const [v, setV] = useState({ email: '', pw: '', company: '', size: '', plan: 'pro' })
  const [err, setErr] = useState({})
  const [busy, setBusy] = useState(false)
  const next = () => {
    const e = {}
    if (s === 0) { if (!/^\S+@\S+\.\S+$/.test(v.email)) e.email = 'Enter a valid email.'; if (v.pw.length < 8) e.pw = 'At least 8 characters.' }
    if (s === 1) { if (!v.company.trim()) e.company = 'Company name is required.'; if (!v.size) e.size = 'Select team size.' }
    setErr(e); if (Object.keys(e).length) return
    if (s === 2) { setBusy(true); setTimeout(() => { setBusy(false); setS(3) }, 1000) } else setS(s + 1)
  }
  return (
    <Stage><div className="mx-auto max-w-xl">
      <ol className="mb-8 flex items-center" aria-label="Progress">{steps.map((st, i) => <li key={st.t} aria-current={i === s ? 'step' : undefined} className={cn('flex items-center', i < steps.length - 1 && 'flex-1')}><span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors', i < s ? 'border-brand-600 bg-brand-600 text-white' : i === s ? 'border-brand-600 text-brand-600' : 'border-slate-300 text-slate-400')}>{i < s ? <Check size={16} /> : <st.i size={16} />}</span><span className={cn('ml-2 hidden text-sm font-medium sm:block', i === s ? 'text-slate-900' : 'text-slate-500')}>{st.t}</span>{i < steps.length - 1 && <span className={cn('mx-3 h-0.5 flex-1 rounded', i < s ? 'bg-brand-600' : 'bg-slate-200')} />}</li>)}</ol>
      <AnimatePresence mode="wait"><motion.div key={s} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.15 }}>
        {s === 0 && <div className="space-y-4"><Field label="Work email" required error={err.email}><Input type="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} /></Field><Field label="Password" required error={err.pw} hint="Minimum 8 characters"><Input type="password" value={v.pw} onChange={(e) => setV({ ...v, pw: e.target.value })} /></Field></div>}
        {s === 1 && <div className="space-y-4"><Field label="Company name" required error={err.company}><Input value={v.company} onChange={(e) => setV({ ...v, company: e.target.value })} /></Field><Field label="Team size" required error={err.size}><DropSelect placeholder="Select…" value={v.size} onChange={(e) => setV({ ...v, size: e.target.value })} options={['1–10', '11–50', '51–200', '200+']} /></Field></div>}
        {s === 2 && <RadioGroup cards value={v.plan} onChange={(p) => setV({ ...v, plan: p })} options={[{ value: 'starter', label: 'Starter — Free', description: 'For individuals' }, { value: 'pro', label: 'Pro — $29/mo', description: 'For growing teams' }, { value: 'ent', label: 'Enterprise — $99/mo', description: 'Advanced security' }]} />}
        {s === 3 && <div className="py-6 text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success-50 text-success-600"><Check size={28} /></span><h3 className="h3 mt-4">You're all set!</h3><p className="mt-1 text-sm text-slate-600">{v.company} is ready on the {v.plan} plan. A confirmation was sent to {v.email}.</p><Button variant="outline" className="mt-5" onClick={() => { setS(0); setV({ email: '', pw: '', company: '', size: '', plan: 'pro' }) }}>Start over</Button></div>}
      </motion.div></AnimatePresence>
      {s < 3 && <div className="mt-8 flex justify-between"><Button variant="ghost" disabled={s === 0} onClick={() => setS(s - 1)}>Back</Button><Button loading={busy} onClick={next}>{s === 2 ? 'Create account' : 'Continue'}</Button></div>}
    </div></Stage>
  )
}

/* ───── Notification system ───── */
function NotificationSystem() {
  const toast = useToast()
  const [list, setList] = useState([
    { id: 1, t: 'Deployment succeeded', b: 'v2.4.0 is live in production.', time: '2m', read: false },
    { id: 2, t: 'New comment from Priya', b: 'On “Pricing page redesign”.', time: '14m', read: false },
    { id: 3, t: 'Weekly report ready', b: 'Your analytics digest is available.', time: '1h', read: true },
  ])
  const unread = list.filter((n) => !n.read).length
  const add = () => { const n = { id: Date.now(), t: 'New order received', b: 'Order #' + (10483 + list.length) + ' · $129.00', time: 'now', read: false }; setList([n, ...list]); toast({ variant: 'info', title: n.t, description: n.b }) }
  return (
    <Stage><div className="flex flex-wrap items-center gap-4">
      <Popover align="start" label="Notifications" className="w-80 !p-0" trigger={<Button variant="outline" size="icon" aria-label={`Notifications (${unread} unread)`} className="relative"><Bell size={18} />{unread > 0 && <motion.span key={unread} initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger-600 px-1 text-[11px] font-bold text-white">{unread}</motion.span>}</Button>}>
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3"><p className="text-sm font-semibold">Notifications</p><button type="button" className="inline-flex items-center gap-1 text-xs font-medium text-brand-600" onClick={() => setList(list.map((n) => ({ ...n, read: true })))}><CheckCheck size={14} />Mark all read</button></div>
        {list.length ? <ul className="max-h-72 overflow-auto">{list.map((n) => <li key={n.id}><button type="button" onClick={() => setList(list.map((x) => (x.id === n.id ? { ...x, read: true } : x)))} className={cn('flex w-full gap-3 border-b border-slate-100 px-4 py-3 text-left hover:bg-slate-50', !n.read && 'bg-brand-50/40')}><span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', n.read ? 'bg-transparent' : 'bg-brand-600')} /><span className="min-w-0 flex-1"><span className="block text-sm font-medium">{n.t}</span><span className="block truncate text-xs text-slate-500">{n.b}</span></span><span className="text-xs text-slate-500">{n.time}</span></button></li>)}</ul> : <EmptyState icon={Bell} title="All caught up" compact />}
      </Popover>
      <Button onClick={add} leftIcon={Plus}>Simulate new notification</Button>
      <Button variant="outline" onClick={() => setList([])}>Clear all</Button>
      <p className="muted w-full">Combines a badge counter, popover inbox and live toast announcement.</p>
    </div></Stage>
  )
}

/* ───── Messaging interface ───── */
const convos = [
  { id: 1, name: 'Daniel Okafor', last: 'Can we move the review to Thursday?', time: '10:24', unread: 2, msgs: [['in', 'Hey! Have you seen the new mockups?'], ['out', 'Yes, they look great 👍'], ['in', 'Can we move the review to Thursday?']] },
  { id: 2, name: 'Priya Raman', last: 'Sent the updated invoice', time: '09:02', unread: 0, msgs: [['in', 'Sent the updated invoice.'], ['out', 'Thanks — received!']] },
  { id: 3, name: 'Design Team', last: 'Sofia: Shipping the update today', time: 'Mon', unread: 0, msgs: [['in', 'Shipping the update today 🚀']] },
]
function Messaging() {
  const [cs, setCs] = useState(convos)
  const [sel, setSel] = useState(1)
  const [txt, setTxt] = useState('')
  const [typing, setTyping] = useState(false)
  const [q, setQ] = useState('')
  const end = useRef()
  const fileRef = useRef()
  const cur = cs.find((c) => c.id === sel)
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [cur?.msgs.length, typing, sel])
  const send = (e) => {
    e.preventDefault(); if (!txt.trim()) return
    setCs((x) => x.map((c) => (c.id === sel ? { ...c, msgs: [...c.msgs, ['out', txt]], last: txt, unread: 0 } : c))); setTxt(''); setTyping(true)
    setTimeout(() => { setTyping(false); setCs((x) => x.map((c) => (c.id === sel ? { ...c, msgs: [...c.msgs, ['in', 'Got it, thanks!']] } : c))) }, 1500)
  }
  const attach = (e) => {
    const f = e.target.files?.[0]; e.target.value = ''; if (!f) return
    const m = `📎 ${f.name}`
    setCs((x) => x.map((c) => (c.id === sel ? { ...c, msgs: [...c.msgs, ['out', m]], last: m, unread: 0 } : c)))
  }
  return (
    <div className="grid h-[28rem] overflow-hidden rounded-xl border border-slate-200 bg-white md:grid-cols-[18rem_1fr]">
      <div className={cn('flex-col border-r border-slate-200 md:flex', sel ? 'hidden' : 'flex')}><div className="p-3"><SearchInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search chats…" /></div>
        <ul className="flex-1 overflow-auto">{cs.filter((c) => c.name.toLowerCase().includes(q.toLowerCase())).map((c) => <li key={c.id}><button type="button" onClick={() => { setSel(c.id); setCs(cs.map((x) => (x.id === c.id ? { ...x, unread: 0 } : x))) }} className={cn('flex w-full items-center gap-3 px-3 py-3 text-left hover:bg-slate-50', sel === c.id && 'bg-brand-50')}><Avatar name={c.name} status="online" /><span className="min-w-0 flex-1"><span className="flex justify-between text-sm"><span className="font-semibold">{c.name}</span><span className="text-xs text-slate-500">{c.time}</span></span><span className="flex justify-between gap-2"><span className="truncate text-xs text-slate-500">{c.last}</span>{c.unread > 0 && <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">{c.unread}</span>}</span></span></button></li>)}</ul></div>
      <div className={cn('min-h-0 flex-col md:flex', sel ? 'flex' : 'hidden')}>
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3"><Button variant="ghost" size="sm" className="md:hidden" onClick={() => setSel(null)}>← Back</Button><Avatar name={cur?.name || 'Chat'} size="sm" status="online" /><div><p className="text-sm font-semibold">{cur?.name}</p><p className="text-xs text-success-600">Online</p></div></div>
        <div className="flex flex-1 flex-col gap-2 overflow-y-auto bg-slate-50/60 p-4" role="log" aria-live="polite">{cur?.msgs.map(([d, m], i) => <Bubble key={i} own={d === 'out'}>{m}</Bubble>)}{typing && <TypingIndicator />}<div ref={end} /></div>
        <form onSubmit={send} className="flex items-center gap-2 border-t border-slate-200 p-3"><input ref={fileRef} type="file" hidden onChange={attach} /><Button type="button" variant="ghost" size="icon" aria-label="Attach file" onClick={() => fileRef.current?.click()}><Paperclip size={18} /></Button><input value={txt} onChange={(e) => setTxt(e.target.value)} aria-label="Message" placeholder="Type a message…" className="h-10 flex-1 rounded-md border border-slate-300 px-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-200" /><Button type="submit" size="icon" aria-label="Send message" disabled={!txt.trim()}><Send size={16} /></Button></form>
      </div>
    </div>
  )
}

/* ───── Searchable dropdown (async) ───── */
function AsyncSearch() {
  const [val, setVal] = useState('')
  const [multi, setMulti] = useState(['Berlin'])
  const [loading, setLoading] = useState(false)
  const [opts, setOpts] = useState([])
  const all = ['Amsterdam', 'Barcelona', 'Berlin', 'Boston', 'Brussels', 'Copenhagen', 'Dublin', 'Lisbon', 'London', 'Madrid', 'Milan', 'Oslo', 'Paris', 'Prague', 'Rome', 'Vienna']
  useEffect(() => { setOpts(all.map((c) => ({ value: c, label: c }))) }, [])
  return (
    <Stage><div className="grid gap-6 sm:grid-cols-2"><Field label="Destination" hint="Type to filter; ↑↓ to move, Enter to select."><Combobox options={opts} value={val} onChange={setVal} placeholder="Search cities…" loading={loading} /></Field><Field label="Assignees (multi)"><Combobox multi value={multi} onChange={setMulti} options={opts} placeholder="Add people…" /></Field></div></Stage>
  )
}

export const sections = [
  { id: 'adv-table', title: 'Advanced: Interactive table', description: 'Sortable, searchable, selectable table with pagination (see Data Display for state variants).', keywords: 'data table advanced', render: () => <DataTable caption="Team" selectable columns={userCols} rows={people} pageSize={4} searchKeys={['name', 'email']} /> },
  { id: 'adv-search', title: 'Advanced: Searchable dropdowns', description: 'Combobox patterns for single and multi selection.', keywords: 'autocomplete select', render: AsyncSearch },
  { id: 'adv-upload', title: 'Advanced: File upload interface', description: 'Drag & drop with progress and validation (try a file larger than 1MB).', keywords: 'attachment', render: () => <Stage><FileUpload maxSizeMB={1} hint="Any file up to 1MB" upload={demoUpload} /></Stage> },
  { id: 'adv-notifications', title: 'Advanced: Notification system', description: 'Badge, inbox popover and toast working together.', keywords: 'alerts bell', render: NotificationSystem },
  { id: 'adv-messaging', title: 'Advanced: Messaging interface', description: 'Conversation list, chat thread, typing indicator and responsive single-pane behavior on mobile.', keywords: 'chat inbox', render: Messaging },
  { id: 'adv-multistep', title: 'Advanced: Multi-step form', description: 'Stepper with per-step validation and animated transitions.', keywords: 'wizard onboarding', render: MultiStep },
]
