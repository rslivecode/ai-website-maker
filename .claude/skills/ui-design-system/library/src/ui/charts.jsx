import { useState, useMemo, useEffect, useId } from 'react'
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  RadialBarChart, RadialBar, ComposedChart, ScatterChart, Scatter, ZAxis, FunnelChart, Funnel, LabelList, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, Legend,
} from 'recharts'
import { AlertCircle, RefreshCw, BarChart3, Table2 } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Skeleton, EmptyState, Button } from './base.jsx'
import { ToggleGroup } from './forms.jsx'
import { CHART_COLORS, compact, money, moneyCompact } from '../lib/format.js'

const axis = { stroke: 'var(--chart-axis)', fontSize: 12, tickLine: false, axisLine: false }
const grid = <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" vertical={false} />

/** Shared tooltip so every chart reads the same. */
export function ChartTooltip({ active, payload, label, formatter }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
      {label !== undefined && <p className="mb-1 font-semibold text-slate-900">{label}</p>}
      {payload.map((p) => (
        <p key={p.dataKey + p.name} className="flex items-center gap-2 text-slate-600">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color || p.payload?.fill }} />{p.name ?? p.dataKey}
          <span className="ml-auto pl-4 font-semibold tabular-nums text-slate-900">{formatter ? formatter(p.value, p.name) : p.value?.toLocaleString()}</span>
        </p>
      ))}
    </div>
  )
}
const tip = (formatter) => <RTooltip content={<ChartTooltip formatter={formatter} />} cursor={{ fill: 'rgba(100,116,139,0.12)', stroke: 'none' }} />

/** Legend that toggles series on click/keyboard. */
export function ToggleLegend({ series, hidden, onToggle }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1" aria-label="Chart legend">
      {series.map((s, i) => {
        const off = hidden.includes(s.key)
        return (
          <li key={s.key}>
            <button type="button" aria-pressed={!off} onClick={() => onToggle(s.key)} className={cn('inline-flex h-7 items-center gap-2 rounded-md px-1.5 text-xs font-medium transition-opacity hover:bg-slate-100', off && 'opacity-45')}>
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color || CHART_COLORS[i % 6] }} />
              <span className={cn('text-slate-700', off && 'line-through')}>{s.label}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * ChartCard: title/description, date-range filter, series toggles, loading/empty/error states
 * and an accessible data summary (with optional visible data table).
 */
export function ChartCard({ title, description, series, ranges, data, summary, state: forced, height = 300, children, className, table }) {
  const [range, setRange] = useState(30)
  const [hidden, setHidden] = useState([])
  const [view, setView] = useState('chart')
  const [state, setState] = useState(forced || 'ready')
  const id = useId()
  useEffect(() => { if (forced) setState(forced) }, [forced])
  const shown = useMemo(() => (ranges && data ? data.slice(-range) : data), [data, range, ranges])
  const toggle = (k) => setHidden((h) => (h.includes(k) ? h.filter((x) => x !== k) : h.length === series.length - 1 ? h : [...h, k]))
  const act = series?.filter((s) => !hidden.includes(s.key))
  const reload = () => { setState('loading'); setTimeout(() => setState('ready'), 900) }
  const text = summary?.(shown, act)
  return (
    <Card className={className}>
      <CardHeader className="flex-wrap">
        <div><CardTitle>{title}</CardTitle>{description && <CardDescription>{description}</CardDescription>}</div>
        <div className="flex items-center gap-2">
          {ranges && <ToggleGroup size="sm" label="Date range" value={range} onChange={(v) => v && setRange(v)} items={[{ value: 7, text: '7d', label: 'Last 7 days' }, { value: 30, text: '30d', label: 'Last 30 days' }, { value: 90, text: '90d', label: 'Last 90 days' }]} />}
          {table && <Button variant="outline" size="icon-sm" aria-label={view === 'chart' ? 'View as table' : 'View as chart'} onClick={() => setView(view === 'chart' ? 'table' : 'chart')}>{view === 'chart' ? <Table2 size={14} /> : <BarChart3 size={14} />}</Button>}
        </div>
      </CardHeader>
      <CardContent>
        {series && <div className="mb-3"><ToggleLegend series={series} hidden={hidden} onToggle={toggle} /></div>}
        <div style={{ height }} className="w-full">
          {state === 'loading' ? <div className="flex h-full items-end gap-2 px-2" role="status" aria-label="Loading chart">{Array.from({ length: 14 }, (_, i) => <div key={i} className="flex-1 animate-pulse rounded-t bg-slate-200/80" style={{ height: `${30 + ((i * 37) % 60)}%` }} />)}</div>
            : state === 'error' ? <EmptyState icon={AlertCircle} title="Failed to load chart" description="We couldn't fetch this data. Please try again." action={<Button variant="outline" size="sm" leftIcon={RefreshCw} onClick={reload}>Retry</Button>} compact className="h-full" />
            : state === 'empty' || !shown?.length ? <EmptyState icon={BarChart3} title="No data yet" description="Data will appear here once activity is recorded." compact className="h-full" />
            : view === 'table' && table ? <div className="scroll-thin h-full overflow-auto">{table(shown, act)}</div>
            : <div role="img" aria-label={`${title}. ${text || ''}`} className="h-full w-full">{children(shown, act, hidden)}</div>}
        </div>
        {text && <p className="mt-3 text-xs text-slate-500" id={`${id}-sum`}><span className="font-semibold text-slate-700">Summary: </span>{text}</p>}
      </CardContent>
    </Card>
  )
}

const fmtK = (v) => compact(v)
const Chart = ({ children }) => <ResponsiveContainer width="100%" height="100%" minWidth={0}>{children}</ResponsiveContainer>

/* ───── Individual charts (data in, JSX out) ───── */
export function AreaChartView({ data, series, xKey = 'label', stacked, fmt = fmtK }) {
  return (
    <Chart><AreaChart data={data} margin={{ left: -8, right: 8, top: 8 }}>
      <defs>{series.map((s) => <linearGradient key={s.key} id={`g-${s.key}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={s.color} stopOpacity={0.35} /><stop offset="100%" stopColor={s.color} stopOpacity={0.02} /></linearGradient>)}</defs>
      {grid}<XAxis dataKey={xKey} {...axis} minTickGap={28} /><YAxis {...axis} tickFormatter={fmt} width={48} />{tip()}
      {series.map((s) => <Area key={s.key} type="monotone" dataKey={s.key} name={s.label} stackId={stacked ? 's' : undefined} stroke={s.color} strokeWidth={2} fill={`url(#g-${s.key})`} />)}
    </AreaChart></Chart>
  )
}
export function BarChartView({ data, series, xKey = 'month', stacked, horizontal, fmt = fmtK }) {
  return (
    <Chart><BarChart data={data} layout={horizontal ? 'vertical' : 'horizontal'} margin={{ left: horizontal ? 8 : -8, right: 8, top: 8 }}>
      {grid}{horizontal ? <><XAxis type="number" {...axis} tickFormatter={fmt} /><YAxis type="category" dataKey={xKey} {...axis} width={90} /></> : <><XAxis dataKey={xKey} {...axis} /><YAxis {...axis} tickFormatter={fmt} width={48} /></>}{tip()}
      {series.map((s, i) => <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.color} stackId={stacked ? 's' : undefined} radius={stacked ? (i === series.length - 1 ? [4, 4, 0, 0] : 0) : [4, 4, 0, 0]} maxBarSize={36} />)}
    </BarChart></Chart>
  )
}
export function LineChartView({ data, series, xKey = 'label', fmt = fmtK }) {
  return (
    <Chart><LineChart data={data} margin={{ left: -8, right: 8, top: 8 }}>
      {grid}<XAxis dataKey={xKey} {...axis} minTickGap={28} /><YAxis {...axis} tickFormatter={fmt} width={48} />{tip()}
      {series.map((s) => <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color} strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />)}
    </LineChart></Chart>
  )
}
export function PieChartView({ data, donut, center }) {
  return (
    <div className="relative h-full w-full">
      <Chart><PieChart>
        {tip()}<Pie data={data} dataKey="value" nameKey="name" innerRadius={donut ? '58%' : 0} outerRadius="82%" paddingAngle={donut ? 3 : 1} stroke="var(--surface)" strokeWidth={2}>{data.map((d, i) => <Cell key={d.name} fill={CHART_COLORS[i % 6]} />)}</Pie>
        <Legend verticalAlign="bottom" iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} formatter={(v) => <span style={{ color: 'var(--chart-text)' }}>{v}</span>} />
      </PieChart></Chart>
      {donut && center && <div className="pointer-events-none absolute inset-x-0 top-[38%] text-center"><p className="text-2xl font-bold text-slate-900">{center.value}</p><p className="text-xs text-slate-500">{center.label}</p></div>}
    </div>
  )
}
export function RadarChartView({ data, series }) {
  return (
    <Chart><RadarChart data={data} outerRadius="72%"><PolarGrid stroke="var(--chart-grid)" /><PolarAngleAxis dataKey="metric" tick={{ fontSize: 12, fill: 'var(--chart-text)' }} /><PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} axisLine={false} />{tip()}
      {series.map((s) => <Radar key={s.key} dataKey={s.key} name={s.label} stroke={s.color} fill={s.color} fillOpacity={0.2} strokeWidth={2} />)}</RadarChart></Chart>
  )
}
export function RadialChartView({ data }) {
  return (
    <Chart><RadialBarChart data={data} innerRadius="25%" outerRadius="95%" startAngle={90} endAngle={-270}><RadialBar dataKey="value" background={{ fill: 'var(--chart-track)' }} cornerRadius={8} />{tip((v) => `${v}%`)}<Legend iconType="circle" iconSize={8} verticalAlign="bottom" wrapperStyle={{ fontSize: 12 }} formatter={(_, e) => <span style={{ color: 'var(--chart-text)' }}>{e.payload.name}</span>} /></RadialBarChart></Chart>
  )
}
export function ComposedChartView({ data, xKey = 'month' }) {
  return (
    <Chart><ComposedChart data={data} margin={{ left: -8, right: 8, top: 8 }}>{grid}<XAxis dataKey={xKey} {...axis} /><YAxis {...axis} tickFormatter={fmtK} width={48} />{tip((v) => money(v))}
      <Bar dataKey="revenue" name="Revenue" fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]} maxBarSize={30} /><Bar dataKey="expenses" name="Expenses" fill={CHART_COLORS[0]} fillOpacity={0.3} radius={[4, 4, 0, 0]} maxBarSize={30} /><Line type="monotone" dataKey="profit" name="Profit" stroke={CHART_COLORS[1]} strokeWidth={2.5} dot={{ r: 3 }} /></ComposedChart></Chart>
  )
}
export function ScatterChartView({ data }) {
  return (
    <Chart><ScatterChart margin={{ left: -8, right: 12, top: 8 }}><CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" /><XAxis type="number" dataKey="spend" name="Ad spend" {...axis} tickFormatter={moneyCompact} /><YAxis type="number" dataKey="conversions" name="Conversions" {...axis} width={48} /><ZAxis dataKey="size" range={[40, 180]} />
      <RTooltip cursor={{ strokeDasharray: '3 3' }} content={<ChartTooltip />} /><Scatter data={data} name="Campaigns" fill={CHART_COLORS[0]} fillOpacity={0.65} /></ScatterChart></Chart>
  )
}
export function FunnelChartView({ data }) {
  return (
    <div className="flex h-full flex-col gap-4 sm:flex-row sm:items-center">
      <div className="h-full min-h-40 flex-1"><Chart><FunnelChart>{tip()}<Funnel dataKey="value" nameKey="name" data={data} isAnimationActive /></FunnelChart></Chart></div>
      <ul className="grid shrink-0 gap-2 text-sm sm:w-56" aria-label="Funnel stages">
        {data.map((d, i) => (
          <li key={d.name} className="flex items-center gap-2.5">
            <span className="h-3 w-3 shrink-0 rounded-sm" style={{ background: d.fill }} />
            <span className="flex-1 text-slate-700">{d.name}</span>
            <span className="font-semibold tabular-nums text-slate-900">{d.value.toLocaleString()}</span>
            <span className="w-11 text-right text-xs tabular-nums text-slate-500">{Math.round((d.value / data[0].value) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ───── Heatmap (CSS grid; keyboard-focusable cells) ───── */
export function Heatmap({ data, hours = ['8a', '9a', '10a', '11a', '12p', '1p', '2p', '3p', '4p', '5p', '6p', '7p'] }) {
  const max = Math.max(...data.flatMap((d) => d.hours))
  const [hover, setHover] = useState(null)
  const shade = (v) => { const t = v / max; return `color-mix(in oklab, var(--color-brand-600) ${Math.round((0.08 + t * 0.92) * 100)}%, transparent)` }   // follows the project's brand colour
  return (
    <div>
      <div className="overflow-x-auto scroll-thin"><div className="min-w-[30rem]">
        <div className="mb-1 grid grid-cols-[2.5rem_repeat(12,minmax(0,1fr))] gap-1 text-[11px] text-slate-400"><span />{hours.map((h) => <span key={h} className="text-center">{h}</span>)}</div>
        {data.map((row) => (
          <div key={row.day} className="mb-1 grid grid-cols-[2.5rem_repeat(12,minmax(0,1fr))] gap-1">
            <span className="flex items-center text-xs text-slate-500">{row.day}</span>
            {row.hours.map((v, i) => <button key={i} type="button" aria-label={`${row.day} ${hours[i]}: ${v} sessions`} onMouseEnter={() => setHover({ d: row.day, h: hours[i], v })} onFocus={() => setHover({ d: row.day, h: hours[i], v })} onMouseLeave={() => setHover(null)} onBlur={() => setHover(null)} className="aspect-square min-h-6 rounded transition-transform hover:scale-110 focus-visible:scale-110" style={{ background: shade(v) }} />)}
          </div>
        ))}
      </div></div>
      <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
        <span aria-live="polite" className="h-5 font-medium text-slate-700">{hover ? `${hover.d} ${hover.h} — ${hover.v} sessions` : 'Hover a cell for details'}</span>
        <span className="flex items-center gap-2">Less{[0.1, 0.35, 0.6, 0.85, 1].map((t) => <span key={t} className="h-3 w-3 rounded-sm" style={{ background: `color-mix(in oklab, var(--color-brand-600) ${Math.round((0.08 + t * 0.92) * 100)}%, transparent)` }} />)}More</span>
      </div>
    </div>
  )
}

/* ───── Sparkline (for stat cards) ───── */
export function Sparkline({ data, color = CHART_COLORS[0], height = 36 }) {
  const id = useId().replace(/:/g, '')
  return (
    <div style={{ height }} aria-hidden className="w-full"><Chart><AreaChart accessibilityLayer={false} tabIndex={-1} data={data.map((v, i) => ({ i, v }))} margin={{ top: 2, bottom: 2, left: 0, right: 0 }}><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity={0.3} /><stop offset="1" stopColor={color} stopOpacity={0} /></linearGradient></defs><Area type="monotone" dataKey="v" stroke={color} strokeWidth={2} fill={`url(#${id})`} isAnimationActive={false} /></AreaChart></Chart></div>
  )
}

/* Basic data table used for "view as table" accessible alternative */
export function MiniTable({ rows, cols }) {
  return (
    <table className="w-full text-left text-xs"><thead className="sticky top-0 bg-white text-slate-500"><tr>{cols.map((c) => <th key={c.key} className="border-b border-slate-200 px-2 py-2 font-semibold">{c.label}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i} className="border-b border-slate-100">{cols.map((c) => <td key={c.key} className="px-2 py-1.5 tabular-nums text-slate-700">{c.fmt ? c.fmt(r[c.key]) : r[c.key]}</td>)}</tr>)}</tbody></table>
  )
}
