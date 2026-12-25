import { LayoutDashboard, Users, Building2, ShieldCheck, BarChart3, Settings, Bell, ScrollText, Server, DollarSign, Activity } from 'lucide-react'
import { AdminShell } from './shared.jsx'
import * as D from '../blocks/dashboard.jsx'
import { Logo } from '../blocks/common.jsx'
import { Card, Badge, Progress, Alert, MarkerDot } from '../ui/base.jsx'
import { DataTable, Trace } from '../ui/data.jsx'
import { ChartCard, ComposedChartView, AreaChartView, FunnelChartView, Heatmap, FINANCE_SERIES } from '../ui/charts.jsx'
import { monthly, daily, funnel, heat } from '../data/sample.js'
import { money, CHART_COLORS as C } from '../lib/format.js'

const sections = [
  { title: 'Platform', items: [{ label: 'Overview', icon: LayoutDashboard }, { label: 'Tenants', icon: Building2 }, { label: 'Users', icon: Users }, { label: 'Roles', icon: ShieldCheck }] },
  { title: 'Operations', items: [{ label: 'Analytics', icon: BarChart3 }, { label: 'System health', icon: Server }, { label: 'Audit log', icon: ScrollText }, { label: 'Notifications', icon: Bell, badge: 4 }, { label: 'Settings', icon: Settings }] },
]
const titles = {
  Overview: 'Platform overview', Tenants: 'Manage tenants', Users: 'Manage users', Roles: 'Set role permissions', Analytics: 'Platform analytics',
  'System health': 'System status', 'Audit log': 'Administrative activity', Notifications: 'Your notifications', Settings: 'Platform settings',
}

const tenants = [
  { id: 1, name: 'Northwind Traders', plan: 'Enterprise', seats: 240, mrr: 4800, status: 'Active', region: 'US East' },
  { id: 2, name: 'Brightlabs', plan: 'Pro', seats: 42, mrr: 1218, status: 'Active', region: 'EU West' },
  { id: 3, name: 'Lumen HQ', plan: 'Pro', seats: 18, mrr: 522, status: 'Pending', region: 'US West' },
  { id: 4, name: 'Fjordworks', plan: 'Enterprise', seats: 310, mrr: 6200, status: 'Active', region: 'EU North' },
  { id: 5, name: 'Kitebox', plan: 'Starter', seats: 5, mrr: 0, status: 'Suspended', region: 'LATAM' },
  { id: 6, name: 'Orbit Labs', plan: 'Pro', seats: 27, mrr: 783, status: 'Active', region: 'APAC' },
  { id: 7, name: 'Quill', plan: 'Starter', seats: 8, mrr: 0, status: 'Active', region: 'APAC' },
]
const audit = [
  { id: 1, time: '2026-12-08 09:41', actor: 'amelia@acme.io', action: 'Updated role permissions', target: 'Role: Editor', ip: '203.0.113.14' },
  { id: 2, time: '2026-12-08 09:12', actor: 'system', action: 'Suspended tenant', target: 'Kitebox', ip: '—' },
  { id: 3, time: '2026-12-08 08:55', actor: 'daniel@acme.io', action: 'Exported user list', target: 'Users (CSV)', ip: '198.51.100.7' },
  { id: 4, time: '2026-12-07 17:30', actor: 'priya@acme.io', action: 'Changed billing plan', target: 'Lumen HQ', ip: '203.0.113.88' },
  { id: 5, time: '2026-12-07 15:02', actor: 'system', action: 'Rotated API keys', target: 'Platform', ip: '—' },
  { id: 6, time: '2026-12-07 11:48', actor: 'sofia@acme.io', action: 'Invited user', target: 'omar@sandstone.ae', ip: '192.0.2.41' },
]
const statusV = { Active: 'success', Pending: 'warning', Suspended: 'danger' }

// Last 30 days behind each card, ending at the number it shows (uptime averages to it). The graph axis starts at 0,
// where a few percent looks flat, so plot the height above the lowest value plus half the range.
const spark = (v) => { const lo = Math.min(...v), pad = (Math.max(...v) - lo) / 2; return v.map((x) => x - lo + pad) }
const trends = {
  mrr: spark([117.6, 118.1, 118.0, 119.2, 120.4, 120.1, 121.5, 122.3, 122.0, 123.8, 125.1, 125.9, 127.2, 128.4]),
  tenants: spark([1250, 1254, 1253, 1258, 1257, 1262, 1267, 1265, 1270, 1269, 1274, 1279, 1278, 1284]),
  users: spark([46993, 47080, 47240, 47310, 47290, 47520, 47700, 47810, 47790, 48060, 48210, 48480, 48650, 48920]),
  uptime: spark([100, 100, 99.98, 100, 99.99, 99.82, 99.99, 100, 100, 99.87, 99.97, 100, 99.98, 99.98]),
}

const Overview = () => (
  <>
    <Alert variant="warning" title="Elevated error rate in EU North">The API gateway in eu-north-1 is returning 1.8% 5xx errors. Engineers are investigating.</Alert>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <D.StatCard icon={DollarSign} label="Platform MRR" value="$128.4K" change={9.2} note="vs last month" data={trends.mrr} color={C[0]} />
      <D.StatCard icon={Building2} label="Active tenants" value="1,284" change={2.7} note="vs last month" data={trends.tenants} color={C[1]} />
      <D.StatCard icon={Users} label="Total users" value="48,920" change={4.1} note="vs last month" data={trends.users} color={C[2]} />
      <D.StatCard icon={Activity} label="API uptime" value="99.97%" note="Last 30 days" data={trends.uptime} color={C[4]} />
    </div>
    <div className="grid gap-4 xl:grid-cols-3">
      <ChartCard className="xl:col-span-2" title="Revenue, expenses & profit" description="Platform financials, year to date" data={monthly} series={FINANCE_SERIES} summary={(d) => `Profit grew from ${money(d[0].profit)} to ${money(d[d.length - 1].profit)}.`}>{(d, s) => <ComposedChartView data={d} series={s} />}</ChartCard>
      <ChartCard title="Signup funnel" description="Last 30 days" data={funnel} height={300} summary={(d) => `${d[4].value.toLocaleString()} of ${d[0].value.toLocaleString()} visitors converted.`}>{(d) => <FunnelChartView data={d} />}</ChartCard>
    </div>
    <div className="grid gap-4 xl:grid-cols-3"><D.RecentActivity /><Card className="xl:col-span-2"><div className="p-5 pb-0"><h3 className="text-base font-semibold">Peak load</h3><p className="mt-1 text-sm text-slate-500">Requests by weekday and hour</p></div><div className="p-5"><Heatmap data={heat} /></div></Card></div>
  </>
)
const Tenants = () => (
  <Card className="p-4"><div className="mb-4"><h3 className="h4">Tenants</h3><p className="muted">Organizations on the platform</p></div>
    <DataTable caption="Tenants" selectable rows={tenants} pageSize={5} searchKeys={['name', 'plan', 'region']} filterKey="status" filterOptions={['Active', 'Pending', 'Suspended'].map((x) => ({ value: x, label: x }))} columns={[{ key: 'name', header: 'Tenant', render: (r) => <span className="font-medium text-slate-900">{r.name}</span> }, { key: 'plan', header: 'Plan' }, { key: 'seats', header: 'Seats', className: 'text-right tabular-nums' }, { key: 'mrr', header: 'MRR', className: 'text-right tabular-nums', render: (r) => money(r.mrr) }, { key: 'region', header: 'Region' }, { key: 'status', header: 'Status', render: (r) => <Badge variant={statusV[r.status]} dot>{r.status}</Badge> }]} />
  </Card>
)
const Analytics = () => (
  <>
    <ChartCard title="Daily active visitors" description="Traffic and sign-ups" ranges data={daily} series={[{ key: 'visitors', label: 'Visitors', color: C[0] }, { key: 'signups', label: 'Sign-ups', color: C[1] }]} summary={(d) => `${d.reduce((a, r) => a + r.visitors, 0).toLocaleString()} visitors in the period.`}>{(d, s) => <AreaChartView data={d} series={s} />}</ChartCard>
    <D.Reports />
  </>
)
const Health = () => (
  <>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[['API gateway', 'Operational', 'success'], ['Database', 'Operational', 'success'], ['Queue workers', 'Degraded', 'warning'], ['Email delivery', 'Operational', 'success']].map(([n, s, t]) => <Card key={n} className="p-5"><p className="text-sm font-medium text-slate-500">{n}</p><div className="mt-2"><MarkerDot tone={t} pulse={t !== 'success'}>{s}</MarkerDot></div></Card>)}</div>
    <Card className="p-5"><h3 className="h4 mb-4">Resource usage</h3><div className="grid gap-5 md:grid-cols-3"><Progress label="CPU" value={46} showValue /><Progress label="Memory" value={71} tone="warning" showValue /><Progress label="Disk" value={38} showValue /></div></Card>
    <div><h3 className="h4 mb-3">Slowest request trace</h3><Trace steps={[{ name: 'POST /api/reports/export', start: 0, duration: 1240, status: 'ok' }, { name: 'auth.verifyToken', start: 8, duration: 42, status: 'ok', depth: 1 }, { name: 'db.query(reports)', start: 60, duration: 610, status: 'ok', depth: 1 }, { name: 'render.pdf', start: 680, duration: 480, status: 'ok', depth: 1 }, { name: 'storage.upload', start: 1170, duration: 70, status: 'pending', depth: 1 }]} /></div>
  </>
)
const Audit = () => (
  <Card className="p-4"><div className="mb-4"><h3 className="h4">Audit log</h3><p className="muted">Immutable record of administrative actions</p></div>
    <DataTable caption="Audit log" rows={audit} pageSize={5} searchKeys={['actor', 'action', 'target']} columns={[{ key: 'time', header: 'Time', className: 'whitespace-nowrap', render: (r) => <span className="font-mono text-xs">{r.time}</span> }, { key: 'actor', header: 'Actor' }, { key: 'action', header: 'Action', render: (r) => <span className="font-medium text-slate-900">{r.action}</span> }, { key: 'target', header: 'Target' }, { key: 'ip', header: 'IP', className: 'font-mono text-xs' }]} /></Card>
)

export default function SuperAdmin() {
  return (
    <AdminShell current="super-admin" brand={<Logo name="Acme Core" />} user={{ name: 'Root Admin', role: 'Platform owner' }} sections={sections} titles={titles} pages={{
      Overview: <Overview />, Tenants: <Tenants />, Users: <D.UserManagement />, Roles: <D.RolePermissions />, Analytics: <Analytics />,
      'System health': <Health />, 'Audit log': <Audit />, Notifications: <div className="max-w-3xl"><D.NotificationCenter /></div>, Settings: <D.SystemSettings />,
    }} />
  )
}
