import { useState, useMemo, useEffect, useId } from 'react'
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, RadialBarChart, RadialBar, ComposedChart, ScatterChart, Scatter, ZAxis, FunnelChart, Funnel, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, Legend } from 'recharts'
import { AlertCircle, RefreshCw, BarChart3, Table2 } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { useScrollHint } from '../lib/hooks.js'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, EmptyState, Button } from './base.jsx'
import { ToggleGroup } from './forms.jsx'
import { CHART_COLORS, LOCALE, compact, money, moneyCompact } from '../lib/format.js'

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
          <span className="ml-auto pl-4 font-semibold tabular-nums text-slate-900">{formatter ? formatter(p.value, p.name) : p.value?.toLocaleString(LOCALE)}</span>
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
// Room on the right for the last x-axis label, which is centred under the last point.
const margin = { left: 0, right: 20, top: 8 }
const Chart = ({ children }) => <ResponsiveContainer width="100%" height="100%" minWidth={0}>{children}</ResponsiveContainer>

/* ───── Individual charts (data in, JSX out) ───── */
export function AreaChartView({ data, series, xKey = 'label', stacked, fmt = fmtK, tipFmt }) {
  return (
    <Chart><AreaChart data={data} margin={margin}>
      <defs>{series.map((s) => <linearGradient key={s.key} id={`g-${s.key}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={s.color} stopOpacity={0.35} /><stop offset="100%" stopColor={s.color} stopOpacity={0.02} /></linearGradient>)}</defs>
      {grid}<XAxis dataKey={xKey} {...axis} minTickGap={28} /><YAxis {...axis} tickFormatter={fmt} width={48} />{tip(tipFmt)}
      {series.map((s) => <Area key={s.key} type="monotone" dataKey={s.key} name={s.label} stackId={stacked ? 's' : undefined} stroke={s.color} strokeWidth={2} fill={`url(#g-${s.key})`} />)}
    </AreaChart></Chart>
  )
}
export function BarChartView({ data, series, xKey = 'month', stacked, horizontal, fmt = fmtK, tipFmt }) {
  return (
    <Chart><BarChart data={data} layout={horizontal ? 'vertical' : 'horizontal'} margin={horizontal ? { ...margin, left: 8 } : margin}>
      {grid}{horizontal ? <><XAxis type="number" {...axis} tickFormatter={fmt} /><YAxis type="category" dataKey={xKey} {...axis} width={104} /></> : <><XAxis dataKey={xKey} {...axis} minTickGap={12} /><YAxis {...axis} tickFormatter={fmt} width={48} /></>}{tip(tipFmt)}
      {series.map((s, i) => <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.color} stackId={stacked ? 's' : undefined} radius={stacked ? (i === series.length - 1 ? [4, 4, 0, 0] : 0) : [4, 4, 0, 0]} maxBarSize={36} />)}
    </BarChart></Chart>
  )
}
export function LineChartView({ data, series, xKey = 'label', fmt = fmtK, tipFmt }) {
  return (
    <Chart><LineChart data={data} margin={margin}>
      {grid}<XAxis dataKey={xKey} {...axis} minTickGap={28} /><YAxis {...axis} tickFormatter={fmt} width={48} />{tip(tipFmt)}
      {series.map((s) => <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color} strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />)}
    </LineChart></Chart>
  )
}
export function PieChartView({ data, donut, center }) {
  return (
    <div className="relative h-full w-full">
      <Chart><PieChart>
        {tip()}<Pie data={data} dataKey="value" nameKey="name" innerRadius={donut ? '58%' : 0} outerRadius="82%" paddingAngle={donut ? 3 : 1} stroke="var(--surface)" strokeWidth={2}>{data.map((d, i) => <Cell key={d.name} fill={CHART_COLORS[i % 6]} />)}</Pie>
        <Legend itemSorter={null} verticalAlign="bottom" iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} formatter={(v) => <span style={{ color: 'var(--chart-text)' }}>{v}</span>} />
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
    <Chart><RadialBarChart data={data} cy="44%" innerRadius="25%" outerRadius="84%" startAngle={90} endAngle={-270}><PolarAngleAxis type="number" domain={[0, 100]} tick={false} /><RadialBar dataKey="value" background={{ fill: 'var(--chart-track)' }} cornerRadius={8} />{tip((v) => `${v}%`)}<Legend itemSorter={null} iconType="circle" iconSize={8} verticalAlign="bottom" wrapperStyle={{ fontSize: 12 }} formatter={(_, e) => <span style={{ color: 'var(--chart-text)' }}>{e.payload.name} · {e.payload.value}%</span>} /></RadialBarChart></Chart>
  )
}
export const FINANCE_SERIES = [
  { key: 'revenue', label: 'Revenue', color: CHART_COLORS[0] },
  { key: 'expenses', label: 'Expenses', color: 'var(--chart-muted)' },
  { key: 'profit', label: 'Profit', color: CHART_COLORS[1], line: true },
]
/** Bars and lines on one axis; a series with `line: true` is drawn as a line. Pass the same series to ChartCard for a legend. */
export function ComposedChartView({ data, series = FINANCE_SERIES, xKey = 'month', fmt = moneyCompact, tipFmt = money }) {
  return (
    <Chart><ComposedChart data={data} margin={margin}>{grid}<XAxis dataKey={xKey} {...axis} minTickGap={12} /><YAxis {...axis} tickFormatter={fmt} width={52} />{tip(tipFmt)}
      {series.filter((s) => !s.line).map((s) => <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.color} radius={[4, 4, 0, 0]} maxBarSize={30} />)}
      {series.filter((s) => s.line).map((s) => <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color} strokeWidth={2.5} dot={{ r: 3 }} />)}</ComposedChart></Chart>
  )
}
export function ScatterChartView({ data }) {
  return (
    <Chart><ScatterChart margin={margin}><CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" /><XAxis type="number" dataKey="spend" name="Ad spend" {...axis} tickFormatter={moneyCompact} /><YAxis type="number" dataKey="conversions" name="Conversions" domain={[0, 'auto']} {...axis} width={48} /><ZAxis dataKey="size" range={[40, 180]} />
      <RTooltip cursor={{ strokeDasharray: '3 3' }} content={<ChartTooltip />} /><Scatter data={data} name="Campaigns" fill={CHART_COLORS[0]} fillOpacity={0.65} /></ScatterChart></Chart>
  )
}
export function FunnelChartView({ data }) {
  return (
    // Follows the card's width, not the screen's: in a narrow card the stage list goes under the funnel.
    <div className="@container h-full"><div className="flex h-full flex-col gap-4 @md:flex-row @md:items-center">
      <div className="min-h-32 min-w-0 flex-1 @md:h-full"><Chart><FunnelChart>{tip()}<Funnel dataKey="value" nameKey="name" data={data} isAnimationActive /></FunnelChart></Chart></div>
      <ul className="grid shrink-0 gap-2 text-sm @md:w-56" aria-label="Funnel stages">
        {data.map((d) => (
          <li key={d.name} className="flex items-center gap-2.5">
            <span className="h-3 w-3 shrink-0 rounded-sm" style={{ background: d.fill }} />
            <span className="flex-1 text-slate-700">{d.name}</span>
            <span className="font-semibold tabular-nums text-slate-900">{d.value.toLocaleString()}</span>
            <span className="w-11 text-right text-xs tabular-nums text-slate-500">{Math.round((d.value / data[0].value) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div></div>
  )
}

/* ───── Heatmap (CSS grid; keyboard-focusable cells) ───── */
export function Heatmap({ data, hours = ['8a', '9a', '10a', '11a', '12p', '1p', '2p', '3p', '4p', '5p', '6p', '7p'] }) {
  const max = Math.max(...data.flatMap((d) => d.hours))
  const [hover, setHover] = useState(null)
  const box = useScrollHint()
  const shade = (v) => { const t = v / max; return `color-mix(in oklab, var(--color-brand-600) ${Math.round((0.08 + t * 0.92) * 100)}%, transparent)` }   // follows the project's brand colour
  return (
    <div>
      <div ref={box} className="overflow-x-auto scroll-thin"><div className="min-w-[30rem]">
        <div className="mb-1 grid grid-cols-[2.5rem_repeat(12,minmax(0,1fr))] gap-1 text-xs text-slate-500"><span />{hours.map((h) => <span key={h} className="text-center">{h}</span>)}</div>
        {data.map((row) => (
          <div key={row.day} className="mb-1 grid grid-cols-[2.5rem_repeat(12,minmax(0,1fr))] gap-1">
            <span className="flex items-center text-xs text-slate-500">{row.day}</span>
            {row.hours.map((v, i) => <button key={i} type="button" aria-label={`${row.day} ${hours[i]}: ${v} sessions`} onMouseEnter={() => setHover({ d: row.day, h: hours[i], v })} onFocus={() => setHover({ d: row.day, h: hours[i], v })} onMouseLeave={() => setHover(null)} onBlur={() => setHover(null)} className="h-8 rounded transition-transform hover:scale-110 focus-visible:scale-110" style={{ background: shade(v) }} />)}
          </div>
        ))}
      </div></div>
      <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
        <span aria-live="polite" className="h-5 font-medium text-slate-700">{hover ? `${hover.d} ${hover.h} — ${hover.v} sessions` : 'Hover or tap a cell for details'}</span>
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
    <table className="w-full text-left text-xs"><thead className="sticky top-0 bg-slate-100 text-slate-600"><tr>{cols.map((c) => <th key={c.key} className="border-b border-slate-200 px-2 py-2 font-semibold">{c.label}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i} className="border-b border-slate-100">{cols.map((c) => <td key={c.key} className="px-2 py-1.5 tabular-nums text-slate-700">{c.fmt ? c.fmt(r[c.key]) : r[c.key]}</td>)}</tr>)}</tbody></table>
  )
}
