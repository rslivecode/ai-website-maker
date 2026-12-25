import { useState } from 'react'
import { motion } from 'framer-motion'
import { Bell, Plus, ArrowUpRight, ArrowDownRight, DollarSign, Users, ShoppingCart, Activity, FileText, UserPlus, Upload, Download, Settings, Shield, Check, CheckCheck, Trash2, Filter, X, LayoutDashboard, BarChart3, CreditCard, Inbox, HelpCircle, User, Mail, Globe, Database, Key, MoreHorizontal, AlertTriangle, MessageSquare, Package, Menu } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { Button, Badge, Avatar, Card, CardHeader, CardTitle, CardDescription, CardContent, Item, EmptyState, Skeleton, Alert } from '../ui/base.jsx'
import { Field, Input, DropSelect, Switch, Checkbox, SearchInput, ToggleGroup } from '../ui/forms.jsx'
import { Tabs, Breadcrumb } from '../ui/nav.jsx'
import { DropdownMenu, Dialog, useToast, Popover } from '../ui/overlays.jsx'
import { DataTable, Table, THead, TH, TR, TD } from '../ui/data.jsx'
import { ChartCard, AreaChartView, BarChartView, Sparkline, PieChartView } from '../ui/charts.jsx'
import { daily, monthly, trafficSources, people, orders, activity } from '../data/sample.js'
import { money, moneyCompact, moneyFixed, CHART_COLORS as C, LOCALE } from '../lib/format.js'
import { statusBadge } from './common.jsx'

/* ───────── Dashboard header ───────── */
const defaultAccountMenu = [{ label: 'Profile', icon: User }, { label: 'Settings', icon: Settings }, { label: 'Help', icon: HelpCircle }, { separator: true }, { label: 'Sign out', destructive: true }]

/** title={null} shows only the breadcrumb: the page then starts with its own h1. */
export function DashboardHeader({ title = 'Dashboard', crumbs, actions, onMenu, user = { name: 'Amelia Hart' }, menuItems = defaultAccountMenu }) {
  const [unread, setUnread] = useState(3)
  return (
    <header className="flex min-h-16 flex-wrap items-center gap-3 border-b border-slate-200 bg-white px-4 py-2 sm:px-6">
      {onMenu && <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation" onClick={onMenu}><Menu size={20} aria-hidden /></Button>}
      <div className="min-w-0 flex-1">{crumbs?.length > 1 && <Breadcrumb items={crumbs} separator={title ? 'chevron' : 'slash'} />}{title && <h1 className="truncate text-lg font-semibold">{title}</h1>}</div>
      <SearchInput className="hidden w-64 md:flex" placeholder="Search…" />
      {actions}
      <Popover align="end" label="Notifications" trigger={<Button variant="ghost" size="icon" aria-label={`Notifications, ${unread} unread`} className="relative"><Bell size={18} />{unread > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-danger-600 ring-2 ring-white" />}</Button>} className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3"><p className="text-sm font-semibold">Notifications</p><button type="button" className="min-h-6 rounded text-xs font-medium text-brand-600 hover:underline" onClick={() => setUnread(0)}>Mark all read</button></div>
        <ul>{activity.slice(0, 3).map((a, i) => <li key={a.id} className="flex gap-3 border-b border-slate-100 px-4 py-3 last:border-0"><Avatar name={a.who} size="sm" /><p className="text-sm text-slate-600"><span className="font-medium text-slate-900">{a.who}</span> {a.what} <span className="font-medium text-slate-900">{a.target}</span><span className="block text-xs text-slate-500">{a.time}</span></p>{i < unread && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-600" />}</li>)}</ul>
      </Popover>
      <DropdownMenu align="end" trigger={<button type="button" aria-label="Account menu" className="rounded-full"><Avatar name={user.name} size="sm" status="online" /></button>} items={menuItems} />
    </header>
  )
}

export const dashNav = [
  { title: 'Overview', items: [{ label: 'Dashboard', icon: LayoutDashboard }, { label: 'Analytics', icon: BarChart3 }, { label: 'Inbox', icon: Inbox, badge: 5 }] },
  { title: 'Manage', items: [{ label: 'Customers', icon: Users }, { label: 'Orders', icon: ShoppingCart }, { label: 'Billing', icon: CreditCard }, { label: 'Settings', icon: Settings }] },
]

/* ───────── Welcome ───────── */
export function Welcome({ name = 'Amelia' }) {
  return (
    <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-brand-600 to-violet-600 p-6 text-white sm:p-8">
      <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10" aria-hidden />
      <div className="relative flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-sm text-white/85">{new Date().toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' })}</p><h2 className="mt-1 text-2xl font-bold sm:text-3xl">{new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening'}, {name}</h2><p className="mt-2 max-w-lg text-white/85">Revenue is up 12.4% this week. You have 5 tasks due today and 3 new customer messages.</p></div>
        <div className="flex gap-3"><Button className="bg-[#ffffff] text-[var(--color-brand-700)] hover:bg-[#f1f5f9] active:bg-[#e2e8f0]" leftIcon={Plus}>New report</Button><Button variant="ghost" className="border border-white/40 bg-white/5 text-white hover:border-white/80 hover:bg-white/5 active:bg-transparent">View tasks</Button></div>
      </div>
    </div>
  )
}

/* ───────── Stat cards ───────── */
/** One KPI tile. change: percent (+ is shown green, − red; omit for none); note: text after it; data: sparkline values. */
export function StatCard({ label, value, change, note = 'vs last week', icon: I, data, color = C[0], loading }) {
  if (loading) return <Card className="p-5"><div className="space-y-3"><Skeleton className="h-4 w-24" /><Skeleton className="h-8 w-32" />{data && <Skeleton className="h-9 w-full" />}</div></Card>
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-2"><p className="text-sm font-medium text-slate-500">{label}</p><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600"><I size={18} aria-hidden /></span></div>
      <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums">{value}</p>
      <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-sm text-slate-500">
        {change !== undefined && <span className={cn('inline-flex items-center gap-1 font-medium', change >= 0 ? 'text-success-600' : 'text-danger-600')}>{change >= 0 ? <ArrowUpRight size={14} aria-hidden /> : <ArrowDownRight size={14} aria-hidden />}<span className="sr-only">{change >= 0 ? 'Up' : 'Down'}</span>{Math.abs(change)}%</span>}{note}
      </p>
      {data && <div className="mt-3"><Sparkline data={data} color={color} /></div>}
    </Card>
  )
}
export function StatCards({ loading }) {
  const stats = [
    ['Total revenue', '$84,230', 12.4, DollarSign, daily.slice(-14).map((d) => d.revenue), C[0]],
    ['Active users', '12,480', 8.1, Users, daily.slice(-14).map((d) => d.visitors), C[1]],
    ['Orders', '1,248', -3.2, ShoppingCart, daily.slice(-14).map((d) => d.orders), C[2]],
    ['Conversion rate', '4.62%', 1.8, Activity, daily.slice(-14).map((d) => d.signups), C[4]],
  ]
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map(([l, v, d, I, s, c]) => <StatCard key={l} label={l} value={v} change={d} icon={I} data={s} color={c} loading={loading} />)}
    </div>
  )
}

/* ───────── Analytics overview ───────── */
export function AnalyticsOverview() {
  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <ChartCard className="xl:col-span-2" title="Revenue overview" description="Daily revenue" ranges data={daily} series={[{ key: 'revenue', label: 'Revenue', color: C[0] }]} summary={(d) => `Revenue totalled ${money(d.reduce((a, r) => a + r.revenue, 0))} over ${d.length} days.`} height={280}>{(d, s) => <AreaChartView data={d} series={s} fmt={moneyCompact} tipFmt={money} />}</ChartCard>
      <ChartCard title="Traffic sources" description="Share of sessions" data={trafficSources} summary={(d) => `${d[0].name} leads with ${Math.round((d[0].value / d.reduce((a, r) => a + r.value, 0)) * 100)}% of sessions.`} height={280}>{(d) => <PieChartView data={d} donut center={{ value: '10.4K', label: 'Sessions' }} />}</ChartCard>
    </div>
  )
}

/* ───────── Recent activity ───────── */
export function RecentActivity({ items = activity, className }) {
  const tone = { success: 'bg-success-600', info: 'bg-brand-600', danger: 'bg-danger-600' }
  return (
    <Card className={className}>
      <CardHeader><div><CardTitle>Recent activity</CardTitle><CardDescription>Latest events in your workspace</CardDescription></div><Button variant="ghost" size="sm">View all</Button></CardHeader>
      <CardContent><ol className="relative space-y-5 border-l border-slate-200 pl-6">{items.map((a, i) => (
        <motion.li key={a.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="relative">
          <span className={cn('absolute -left-[1.9rem] top-1 h-3 w-3 rounded-full ring-4 ring-white', tone[a.type])} aria-hidden />
          <p className="text-sm text-slate-600"><span className="font-semibold text-slate-900">{a.who}</span> {a.what} <span className="font-semibold text-slate-900">{a.target}</span></p><p className="text-xs text-slate-500">{a.time}</p></motion.li>))}</ol></CardContent>
    </Card>
  )
}

/* ───────── Quick actions ───────── */
export function QuickActions({ className }) {
  const toast = useToast()
  const a = [[UserPlus, 'Invite user', 'Add a teammate'], [FileText, 'New invoice', 'Bill a customer'], [Upload, 'Import data', 'CSV or Excel'], [Package, 'Add product', 'List an item'], [Download, 'Export report', 'PDF or CSV'], [Settings, 'Preferences', 'Customize']]
  return (
    <Card className={className}><CardHeader><div><CardTitle>Quick actions</CardTitle><CardDescription>Common tasks, one click away</CardDescription></div></CardHeader>
      <CardContent><div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{a.map(([I, t, d]) => <button key={t} type="button" onClick={() => toast({ variant: 'info', title: t })} className="group flex flex-col items-start rounded-lg border border-slate-200 p-4 text-left transition-colors hover:border-brand-300 hover:bg-brand-50/40"><span className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600 transition-colors group-hover:bg-brand-600 group-hover:text-white"><I size={18} /></span><span className="text-sm font-semibold">{t}</span><span className="text-xs text-slate-500">{d}</span></button>)}</div></CardContent></Card>
  )
}

/* ───────── Search & filter toolbar ───────── */
const FILTERS = ['Status: Active', 'Status: Pending', 'Plan: Pro', 'Plan: Enterprise', 'Role: Admin']
/** `onExport` and `onAdd` run your own actions; without them the buttons show a toast. */
export function FilterToolbar({ onExport, onAdd }) {
  const toast = useToast()
  const [q, setQ] = useState(''), [status, setStatus] = useState('all'), [range, setRange] = useState('30'), [chips, setChips] = useState(['Status: Active', 'Plan: Pro'])
  return (
    <Card className="p-4">
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput className="w-full sm:w-auto sm:min-w-56 sm:flex-1" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or email…" />
        <div className="flex w-full gap-3 sm:w-auto">
          <div className="min-w-0 flex-1 sm:w-36 sm:flex-none"><DropSelect aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} options={[{ value: 'all', label: 'All statuses' }, 'Active', 'Pending', 'Suspended']} /></div>
          <div className="min-w-0 flex-1 sm:w-36 sm:flex-none"><DropSelect aria-label="Date range" value={range} onChange={(e) => setRange(e.target.value)} options={[{ value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }, { value: '90', label: 'Last 90 days' }]} /></div>
        </div>
        <div className="flex gap-2"><Popover align="end" label="More filters" trigger={<Button variant="outline" size="icon" aria-label="More filters"><Filter size={16} aria-hidden /></Button>}><div className="space-y-3">{FILTERS.map((f) => <Checkbox key={f} label={f} checked={chips.includes(f)} onChange={(on) => setChips(on ? [...chips, f] : chips.filter((x) => x !== f))} />)}</div></Popover><Button variant="outline" leftIcon={Download} onClick={onExport ?? (() => toast({ variant: 'success', title: 'Export started' }))}>Export</Button><Button leftIcon={Plus} onClick={onAdd ?? (() => toast({ variant: 'info', title: 'Add record' }))}>Add</Button></div>
      </div>
      {chips.length > 0 && <div className="mt-3 flex flex-wrap items-center gap-2">{chips.map((c) => <Badge key={c} variant="brand" className="gap-1 pr-1">{c}<button type="button" aria-label={`Remove filter ${c}`} onClick={() => setChips(chips.filter((x) => x !== c))} className="-mr-1 flex h-6 w-6 items-center justify-center rounded-full hover:bg-brand-100"><X size={12} /></button></Badge>)}<button type="button" className="h-6 rounded px-1 text-xs font-medium text-slate-600 hover:text-slate-900 hover:underline" onClick={() => setChips([])}>Clear all</button></div>}
    </Card>
  )
}

/* ───────── Data table section (orders) ───────── */
export function OrdersTable() {
  const cols = [
    { key: 'id', header: 'Order', render: (r) => <span className="font-mono text-xs font-medium">{r.id}</span> },
    { key: 'customer', header: 'Customer', render: (r) => <div className="flex items-center gap-2"><Avatar name={r.customer} size="xs" />{r.customer}</div> },
    { key: 'date', header: 'Date' }, { key: 'items', header: 'Items', className: 'text-right' },
    { key: 'status', header: 'Status', render: (r) => statusBadge(r.status) },
    { key: 'total', header: 'Total', className: 'text-right tabular-nums', render: (r) => <span className="font-medium text-slate-900">{moneyFixed(r.total)}</span> },
  ]
  return <Card className="p-4"><div className="mb-4 flex items-center justify-between"><div><h3 className="h4">Recent orders</h3><p className="muted">Manage and track customer orders</p></div></div><DataTable caption="Orders" columns={cols} rows={orders} rowKey="id" pageSize={5} searchKeys={['id', 'customer']} filterKey="status" filterOptions={['Delivered', 'Shipped', 'Processing', 'Cancelled'].map((x) => ({ value: x, label: x }))} /></Card>
}

/* ───────── User management ───────── */
export function UserManagement() {
  const [rows, setRows] = useState(people)
  const [inv, setInv] = useState(false)
  const [email, setEmail] = useState(''), [role, setRole] = useState('Viewer')
  const toast = useToast()
  const cols = [
    { key: 'name', header: 'User', render: (r) => <div className="flex items-center gap-3"><Avatar name={r.name} size="sm" /><div><p className="font-medium text-slate-900">{r.name}</p><p className="text-xs text-slate-500">{r.email}</p></div></div> },
    { key: 'role', header: 'Role', render: (r) => <div className="w-28"><DropSelect aria-label={`Role for ${r.name}`} className="h-8" value={r.role} onChange={(e) => { setRows(rows.map((x) => (x.id === r.id ? { ...x, role: e.target.value } : x))); toast({ variant: 'success', title: 'Role updated', description: `${r.name} is now ${e.target.value}` }) }} options={['Admin', 'Editor', 'Viewer']} /></div> },
    { key: 'status', header: 'Status', render: (r) => statusBadge(r.status) },
    { key: 'joined', header: 'Joined' },
    { key: 'actions', header: <span className="sr-only">Actions</span>, sortable: false, className: 'text-right', render: (r) => <DropdownMenu align="end" label={`Actions for ${r.name}`} trigger={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${r.name}`}><MoreHorizontal size={16} /></Button>} items={[{ label: 'View profile', icon: Users }, { label: r.status === 'Suspended' ? 'Reactivate' : 'Suspend', icon: Shield, onSelect: () => setRows(rows.map((x) => (x.id === r.id ? { ...x, status: r.status === 'Suspended' ? 'Active' : 'Suspended' } : x))) }, { separator: true }, { label: 'Remove', icon: Trash2, destructive: true, onSelect: () => setRows(rows.filter((x) => x.id !== r.id)) }]} /> },
  ]
  return (
    <Card className="p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h3 className="h4">User management</h3><p className="muted">{rows.length} members in your workspace</p></div><Button leftIcon={UserPlus} onClick={() => setInv(true)}>Invite user</Button></div>
      <DataTable caption="Users" selectable columns={cols} rows={rows} pageSize={6} searchKeys={['name', 'email']} filterKey="status" filterOptions={['Active', 'Pending', 'Suspended'].map((x) => ({ value: x, label: x }))} />
      <Dialog open={inv} onClose={() => setInv(false)} title="Invite a teammate" description="They'll receive an email with a link to join." footer={<><Button variant="outline" onClick={() => setInv(false)}>Cancel</Button><Button disabled={!/^\S+@\S+\.\S+$/.test(email)} onClick={() => { setRows([{ id: Date.now(), name: email.split('@')[0], email, role, status: 'Pending', plan: 'Starter', spend: 0, joined: '2026-12-08' }, ...rows]); setInv(false); setEmail(''); toast({ variant: 'success', title: 'Invitation sent', description: email }) }}>Send invite</Button></>}>
        <div className="space-y-4 pb-2"><Field label="Email address" required><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="teammate@company.com" /></Field><Field label="Role"><DropSelect value={role} onChange={(e) => setRole(e.target.value)} options={['Admin', 'Editor', 'Viewer']} /></Field></div>
      </Dialog>
    </Card>
  )
}

/* ───────── Roles & permissions ───────── */
export function RolePermissions() {
  const perms = ['View dashboard', 'Manage users', 'Edit content', 'Manage billing', 'Delete records', 'Export data']
  const [m, setM] = useState({ Admin: [1, 1, 1, 1, 1, 1], Editor: [1, 0, 1, 0, 0, 1], Viewer: [1, 0, 0, 0, 0, 0] })
  const [dirty, setDirty] = useState(false)
  const toast = useToast()
  return (
    <Card>
      <CardHeader><div><CardTitle>Roles & permissions</CardTitle><CardDescription>Control what each role can do.</CardDescription></div><Button disabled={!dirty} onClick={() => { setDirty(false); toast({ variant: 'success', title: 'Permissions saved' }) }}>Save changes</Button></CardHeader>
      <CardContent className="!pt-4"><Table caption="Permission matrix"><THead><tr><TH>Permission</TH>{Object.keys(m).map((r) => <TH key={r} className="text-center">{r}</TH>)}</tr></THead>
        <tbody>{perms.map((p, i) => <TR key={p}><TD className="font-medium text-slate-900">{p}</TD>{Object.keys(m).map((r) => <TD key={r} className="text-center"><div className="flex justify-center"><Checkbox aria-label={`${r}: ${p}`} checked={!!m[r][i]} disabled={r === 'Admin'} onChange={(v) => { setM({ ...m, [r]: m[r].map((x, k) => (k === i ? +v : x)) }); setDirty(true) }} /></div></TD>)}</TR>)}</tbody></Table></CardContent>
    </Card>
  )
}

/* ───────── Reports & analytics ───────── */
export function Reports() {
  const toast = useToast()
  const reports = [['Monthly revenue summary', 'Finance', 'Dec 1, 2026', 'Ready'], ['Customer retention cohort', 'Growth', 'Nov 28, 2026', 'Ready'], ['Marketing attribution', 'Marketing', 'Nov 24, 2026', 'Generating'], ['Inventory forecast', 'Operations', 'Nov 20, 2026', 'Failed']]
  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <ChartCard className="xl:col-span-2" title="Revenue vs expenses" description="Year to date" data={monthly} series={[{ key: 'revenue', label: 'Revenue', color: C[0] }, { key: 'expenses', label: 'Expenses', color: C[1] }]} summary={(d) => `Revenue peaked at ${money(Math.max(...d.map((x) => x.revenue)))}.`} height={260}>{(d, s) => <BarChartView data={d} series={s} fmt={moneyCompact} tipFmt={money} />}</ChartCard>
      <Card><CardHeader><div><CardTitle>Saved reports</CardTitle><CardDescription>Download or schedule</CardDescription></div></CardHeader><CardContent><ul className="space-y-3">{reports.map(([t, c, d, s]) => <li key={t} className="flex items-center gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600"><FileText size={16} /></span><div className="min-w-0 flex-1"><p className="text-sm font-medium">{t}</p><p className="text-xs text-slate-500">{c} · <span className="whitespace-nowrap">{d}</span></p></div>{s === 'Ready' ? <Button variant="ghost" size="icon-sm" aria-label={`Download ${t}`} onClick={() => toast({ variant: 'success', title: 'Download started', description: t })}><Download size={16} /></Button> : <Badge variant={s === 'Failed' ? 'danger' : 'warning'}>{s}</Badge>}</li>)}</ul></CardContent></Card>
    </div>
  )
}

/* ───────── System settings ───────── */
export function SystemSettings() {
  const toast = useToast()
  const [dirty, setDirty] = useState(false)
  const [linked, setLinked] = useState(['SMTP email', 'PostgreSQL'])
  const mark = () => setDirty(true)
  return (
    <Card>
      <CardHeader><div><CardTitle>System settings</CardTitle><CardDescription>Platform-wide configuration.</CardDescription></div></CardHeader>
      <CardContent className="!pt-4">
        <Tabs label="System settings" tabs={[{ value: 'general', label: 'General', icon: Settings }, { value: 'security', label: 'Security', icon: Shield }, { value: 'integrations', label: 'Integrations', icon: Key }]}>
          {(v) => v === 'general' ? (
            <div className="grid max-w-2xl gap-4"><Field label="Platform name"><Input defaultValue="Acme Platform" onChange={mark} /></Field><div className="grid gap-4 sm:grid-cols-2"><Field label="Default language"><DropSelect defaultValue="English" onChange={mark} options={['English', 'Spanish', 'German', 'French']} /></Field><Field label="Time zone"><DropSelect defaultValue="UTC" onChange={mark} options={['UTC', 'America/New_York', 'Europe/Berlin', 'Asia/Tokyo']} /></Field></div><Switch label="Maintenance mode" description="Show a maintenance page to visitors." onChange={mark} /></div>
          ) : v === 'security' ? (
            <div className="max-w-2xl space-y-4"><Switch label="Require two-factor authentication" description="All members must set up 2FA." defaultChecked onChange={mark} /><Switch label="Session timeout" description="Sign out inactive users after 30 minutes." defaultChecked onChange={mark} /><Switch label="IP allow-list" description="Restrict admin access to specific IP ranges." onChange={mark} /><Alert variant="warning" title="Audit logging is always on">Security events are retained for 365 days.</Alert></div>
          ) : (
            <div className="grid max-w-2xl gap-3">{[[Mail, 'SMTP email'], [Database, 'PostgreSQL'], [Globe, 'CDN']].map(([I, n]) => { const on = linked.includes(n); return <Item key={n} icon={I} title={n} description={on ? 'Connected' : 'Not configured'} action={<Button size="sm" variant={on ? 'outline' : 'primary'} aria-label={`${on ? 'Disconnect' : 'Connect'} ${n}`} onClick={() => { setLinked(on ? linked.filter((x) => x !== n) : [...linked, n]); mark() }}>{on ? 'Disconnect' : 'Connect'}</Button>} /> })}</div>
          )}
        </Tabs>
        <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">{dirty && <span className="text-sm text-slate-500">Unsaved changes</span>}<Button variant="outline" disabled={!dirty} onClick={() => setDirty(false)}>Discard</Button><Button disabled={!dirty} onClick={() => { setDirty(false); toast({ variant: 'success', title: 'Settings saved' }) }}>Save changes</Button></div>
      </CardContent>
    </Card>
  )
}

/* ───────── Notification center ───────── */
const seed = [
  { id: 1, icon: ShoppingCart, tone: 'brand', title: 'New order #10482', body: 'Amelia Hart purchased 3 items — $284.50', time: '5 min ago', read: false },
  { id: 2, icon: AlertTriangle, tone: 'danger', title: 'Payment failed', body: 'Invoice #3041 could not be charged.', time: '1 hr ago', read: false },
  { id: 3, icon: MessageSquare, tone: 'brand', title: 'New message from Daniel', body: '“Can we move the review to Thursday?”', time: '3 hr ago', read: false },
  { id: 4, icon: Shield, tone: 'success', title: 'Security scan complete', body: 'No vulnerabilities were found.', time: 'Yesterday', read: true },
  { id: 5, icon: Users, tone: 'brand', title: 'Priya joined your workspace', body: 'Assigned the Viewer role.', time: 'Yesterday', read: true },
]
export function NotificationCenter() {
  const [items, setItems] = useState(seed)
  const [tab, setTab] = useState('all')
  const shown = items.filter((n) => tab === 'all' || !n.read)
  const unread = items.filter((n) => !n.read).length
  const tone = { brand: 'bg-brand-50 text-brand-600', danger: 'bg-danger-50 text-danger-600', success: 'bg-success-50 text-success-600' }
  return (
    <Card>
      <CardHeader className="flex-wrap items-center"><div><CardTitle>Notification center</CardTitle><CardDescription>{unread} unread</CardDescription></div><div className="flex items-center gap-2"><ToggleGroup size="sm" label="Filter" value={tab} onChange={(v) => v && setTab(v)} items={[{ value: 'all', text: 'All', label: 'All' }, { value: 'unread', text: 'Unread', label: 'Unread' }]} /><Button variant="outline" size="sm" leftIcon={CheckCheck} disabled={!unread} onClick={() => setItems(items.map((n) => ({ ...n, read: true })))}>Mark all read</Button></div></CardHeader>
      <CardContent className="!pt-3">
        {shown.length === 0 ? <EmptyState icon={Bell} title="You're all caught up" description="No unread notifications right now." compact /> : (
          <ul className="divide-y divide-slate-100">{shown.map((n) => <li key={n.id} className="flex gap-3 py-3.5"><span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-full', tone[n.tone])}><n.icon size={18} /></span><div className="min-w-0 flex-1"><p className="flex items-center gap-2 text-sm font-semibold">{n.title}{!n.read && <><span className="h-2 w-2 shrink-0 rounded-full bg-brand-600" aria-hidden /><span className="sr-only">(unread)</span></>}</p><p className="text-sm text-slate-600">{n.body}</p><p className="mt-0.5 text-xs text-slate-500">{n.time}</p></div>
            <div className="flex shrink-0 items-start gap-1">{!n.read && <Button variant="ghost" size="icon-sm" aria-label={`Mark “${n.title}” as read`} onClick={() => setItems(items.map((x) => (x.id === n.id ? { ...x, read: true } : x)))}><Check size={16} /></Button>}<Button variant="ghost" size="icon-sm" aria-label={`Delete “${n.title}”`} onClick={() => setItems(items.filter((x) => x.id !== n.id))}><Trash2 size={16} /></Button></div></li>)}</ul>)}
      </CardContent>
    </Card>
  )
}
