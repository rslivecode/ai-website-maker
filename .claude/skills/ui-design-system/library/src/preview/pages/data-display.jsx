import { useState } from 'react'
import { Stage, Row, Grid, StateTabs } from '../kit.jsx'
import { Badge, Avatar, Button } from '../../ui/base.jsx'
import { Table, THead, TH, TR, TD, DataTable, CodeBlock, Bubble, TypingIndicator, Message, MessageScroller, Trace, Direction } from '../../ui/data.jsx'
import { ChartCard, BarChartView } from '../../ui/charts.jsx'
import { ToggleGroup } from '../../ui/forms.jsx'
import { people, monthly, money, CHART_COLORS } from '../../data/sample.js'
import { Plus, Download } from 'lucide-react'

export const statusBadge = (s) => <Badge variant={{ Active: 'success', Pending: 'warning', Suspended: 'danger', Delivered: 'success', Shipped: 'brand', Processing: 'warning', Cancelled: 'danger' }[s] || 'neutral'} dot>{s}</Badge>
export const userCols = [
  { key: 'name', header: 'User', render: (r) => <div className="flex items-center gap-3"><Avatar name={r.name} size="sm" /><div><p className="font-medium text-slate-900">{r.name}</p><p className="text-xs text-slate-500">{r.email}</p></div></div> },
  { key: 'role', header: 'Role' },
  { key: 'status', header: 'Status', render: (r) => statusBadge(r.status) },
  { key: 'plan', header: 'Plan' },
  { key: 'spend', header: 'Spend', className: 'text-right tabular-nums', render: (r) => money(r.spend) },
]

function DataTableDemo() {
  return (
    <StateTabs states={['ready', 'loading', 'empty', 'error']}>
      {(s) => <DataTable caption="Users" selectable columns={userCols} rows={s === 'empty' ? [] : people} state={s === 'empty' ? 'ready' : s} onRetry={() => {}} pageSize={5} searchKeys={['name', 'email', 'role']} filterKey="status" filterOptions={['Active', 'Pending', 'Suspended'].map((x) => ({ value: x, label: x }))} toolbar={<Button size="sm" leftIcon={Plus}>Add user</Button>} emptyTitle="No users yet" />}
    </StateTabs>
  )
}
function MessageDemo() {
  const [msgs, setMsgs] = useState([
    { id: 1, name: 'Support Bot', role: 'Bot', time: '10:02', text: 'Hi! How can I help you today?' },
    { id: 2, name: 'You', own: true, time: '10:03', text: 'I need to update the billing email on my account.' },
    { id: 3, name: 'Support Bot', role: 'Bot', time: '10:03', text: 'Sure — go to Settings → Billing and choose “Edit contact”. Want me to link you there?' },
  ])
  const [typing, setTyping] = useState(false)
  const send = (t) => {
    setMsgs((m) => [...m, { id: Date.now(), name: 'You', own: true, time: 'now', text: t }])
    setTyping(true)
    setTimeout(() => { setTyping(false); setMsgs((m) => [...m, { id: Date.now() + 1, name: 'Support Bot', role: 'Bot', time: 'now', text: 'Thanks! A teammate will follow up shortly.' }]) }, 1400)
  }
  return <MessageScroller className="h-96" messages={msgs} onSend={send} typing={typing} />
}
function DirectionDemo() {
  const [dir, setDir] = useState('ltr')
  return (
    <Stage><div className="space-y-4">
      <ToggleGroup label="Direction" value={dir} onChange={(v) => v && setDir(v)} items={[{ value: 'ltr', text: 'LTR', label: 'Left to right' }, { value: 'rtl', text: 'RTL', label: 'Right to left' }]} />
      <Direction dir={dir} className="rounded-xl border border-slate-200 p-4">
        <div className="flex items-start gap-3"><Avatar name="Amelia Hart" /><div className="flex-1"><p className="font-semibold">{dir === 'rtl' ? 'أميليا هارت' : 'Amelia Hart'}</p><p className="text-sm text-slate-600">{dir === 'rtl' ? 'أحببت التصميم الجديد، يبدو رائعاً على جميع الأجهزة.' : 'Loved the new design — looks great on every device.'}</p></div><Badge variant="success">{dir === 'rtl' ? 'جديد' : 'New'}</Badge></div>
        <div className="mt-4 flex gap-2"><Button size="sm" leftIcon={Plus}>{dir === 'rtl' ? 'إضافة' : 'Add'}</Button><Button size="sm" variant="outline" rightIcon={Download}>{dir === 'rtl' ? 'تنزيل' : 'Download'}</Button></div>
      </Direction>
      <p className="muted">Layouts use logical flow (flex/gap) so they mirror automatically when <code className="font-mono text-xs">dir="rtl"</code>.</p>
    </div></Stage>
  )
}

const code = `import { Button } from './ui/base.jsx'

// A reusable call-to-action
export default function Hero() {
  const title = "Build faster"
  return <Button size="lg" variant="primary">Get started</Button>
}`

export const sections = [
  {
    id: 'table', title: 'Table', description: 'Semantic, horizontally scrollable table with caption and sticky-style header.', keywords: 'rows columns grid',
    render: () => (
      <Table caption="Recent invoices"><THead><tr><TH>Invoice</TH><TH>Customer</TH><TH>Status</TH><TH className="text-right">Amount</TH></tr></THead>
        <tbody>{[['INV-3041', 'Northwind', 'Pending', 1240], ['INV-3040', 'Brightlabs', 'Active', 860], ['INV-3039', 'Lumen HQ', 'Suspended', 420], ['INV-3038', 'Fjordworks', 'Active', 2310]].map((r) => <TR key={r[0]}><TD className="font-mono text-xs">{r[0]}</TD><TD className="font-medium text-slate-900">{r[1]}</TD><TD>{statusBadge(r[2])}</TD><TD className="text-right tabular-nums">{money(r[3])}</TD></TR>)}</tbody></Table>
    ),
  },
  { id: 'data-table', title: 'Data Table', description: 'Search, filter, sort (click headers), select rows and paginate — with loading, empty and error states.', keywords: 'sort filter search paginate', render: DataTableDemo },
  {
    id: 'chart', title: 'Chart', description: 'Chart card with legend toggles, accessible summary and a table alternative. See the Charts & Analytics page for every chart type.', keywords: 'graph analytics',
    render: () => <ChartCard title="Revenue vs expenses" description="Monthly, last 12 months" table={(rows) => <table className="w-full text-xs"><tbody>{rows.map((r) => <tr key={r.month} className="border-b border-slate-100"><td className="py-1.5">{r.month}</td><td className="text-right tabular-nums">{money(r.revenue)}</td><td className="text-right tabular-nums">{money(r.expenses)}</td></tr>)}</tbody></table>} data={monthly} series={[{ key: 'revenue', label: 'Revenue', color: CHART_COLORS[0] }, { key: 'expenses', label: 'Expenses', color: CHART_COLORS[1] }]} summary={(d) => `Revenue grew from ${money(d[0].revenue)} in ${d[0].month} to ${money(d[d.length - 1].revenue)} in ${d[d.length - 1].month}.`} height={260}>{(d, s) => <BarChartView data={d} series={s} />}</ChartCard>,
  },
  { id: 'code', title: 'Code Block', description: 'Syntax-tinted code with line numbers and a copy button.', keywords: 'snippet pre', render: () => <CodeBlock code={code} title="Hero.jsx" /> },
  {
    id: 'bubble', title: 'Bubble', description: 'Chat bubbles with timestamps, delivery status and a typing indicator.', keywords: 'chat message',
    render: () => <Stage><div className="mx-auto flex max-w-lg flex-col gap-2"><Bubble time="10:21">Hey! Did you get the designs?</Bubble><Bubble own time="10:22" status="sent">Yes — reviewing now 👍</Bubble><Bubble own time="10:23" status="sending">One question about the header…</Bubble><Bubble own time="10:23" status="failed">Message not delivered</Bubble><TypingIndicator /></div></Stage>,
  },
  {
    id: 'message', title: 'Message & Message Scroller', description: 'Conversation log with auto-scroll, “jump to latest” and a composer. Try sending a message.', keywords: 'chat conversation scroll',
    render: () => <Grid cols="lg:grid-cols-2"><MessageDemo /><Stage label="Message anatomy"><div className="space-y-4"><Message name="Daniel Okafor" time="09:14" role="Admin">Deployment finished successfully. 🎉</Message><Message name="You" own time="09:15">Great work — shipping to production now.</Message></div></Stage></Grid>,
  },
  {
    id: 'trace', title: 'Trace', description: 'Waterfall timeline of nested spans for a request or job.', keywords: 'timeline waterfall performance span',
    render: () => <Trace steps={[{ name: 'POST /api/checkout', start: 0, duration: 920, status: 'ok' }, { name: 'auth.verifyToken', start: 10, duration: 60, status: 'ok', depth: 1 }, { name: 'db.cart.load', start: 80, duration: 180, status: 'ok', depth: 1 }, { name: 'payments.charge', start: 270, duration: 520, status: 'error', depth: 1 }, { name: 'stripe.createIntent', start: 290, duration: 480, status: 'error', depth: 2 }, { name: 'email.sendReceipt', start: 800, duration: 110, status: 'pending', depth: 1 }]} />,
  },
  { id: 'direction', title: 'Direction', description: 'Switch between LTR and RTL layouts to verify bidirectional support.', keywords: 'rtl arabic i18n', render: DirectionDemo },
]
