import { Grid } from '../kit.jsx'
import { ChartCard, AreaChartView, BarChartView, LineChartView, PieChartView, RadarChartView, RadialChartView, ComposedChartView, ScatterChartView, FunnelChartView, Heatmap, MiniTable, FINANCE_SERIES } from '../../ui/charts.jsx'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../ui/base.jsx'
import { daily, monthly, trafficSources, skills, goals, scatter, funnel, heat } from '../../data/sample.js'
import { CHART_COLORS as C, LOCALE, money, moneyCompact, compact } from '../../lib/format.js'

const n = (v) => v.toLocaleString(LOCALE)
const S = (key, label, i) => ({ key, label, color: C[i] })
const dailyTable = (cols) => (rows) => <MiniTable rows={rows.slice().reverse().slice(0, 30)} cols={[{ key: 'label', label: 'Date' }, ...cols]} />
const first = (d, k) => d[0][k], last = (d, k) => d[d.length - 1][k]
const sum = (d, k) => d.reduce((a, r) => a + r[k], 0)

export const sections = [
  {
    id: 'area', title: 'Area chart', description: 'Trend over time with gradient fill, series toggles and a date-range filter.', keywords: 'trend visitors',
    render: () => (
      <Grid cols="lg:grid-cols-2">
        <ChartCard title="Visitors & sign-ups" description="Daily traffic" ranges data={daily} series={[S('visitors', 'Visitors', 0), S('signups', 'Sign-ups', 1)]} table={dailyTable([{ key: 'visitors', label: 'Visitors' }, { key: 'signups', label: 'Sign-ups' }])}
          summary={(d) => `Over ${d.length} days there were ${compact(sum(d, 'visitors'))} visitors and ${compact(sum(d, 'signups'))} sign-ups. Visitors moved from ${n(first(d, 'visitors'))} to ${n(last(d, 'visitors'))} per day.`}>{(d, s) => <AreaChartView data={d} series={s} />}</ChartCard>
        <ChartCard title="Stacked area" description="Device mix per month" data={monthly} series={[S('desktop', 'Desktop', 0), S('mobile', 'Mobile', 4), S('tablet', 'Tablet', 2)]}
          summary={(d) => `Desktop and mobile sessions grow through the year, peaking in ${d[d.length - 1].month}.`}>{(d, s) => <AreaChartView data={d} series={s} xKey="month" stacked />}</ChartCard>
      </Grid>
    ),
  },
  {
    id: 'bar', title: 'Bar & stacked charts', description: 'Compare categories; stack to show composition; horizontal for long labels.', keywords: 'column compare stacked',
    render: () => (
      <Grid cols="lg:grid-cols-2">
        <ChartCard title="Revenue vs expenses" description="Monthly comparison" data={monthly} series={[S('revenue', 'Revenue', 0), S('expenses', 'Expenses', 1)]} summary={(d) => `Total revenue ${money(sum(d, 'revenue'))} against ${money(sum(d, 'expenses'))} in expenses.`}>{(d, s) => <BarChartView data={d} series={s} fmt={moneyCompact} tipFmt={money} />}</ChartCard>
        <ChartCard title="Stacked bars" description="Sessions by device" data={monthly} series={[S('desktop', 'Desktop', 0), S('mobile', 'Mobile', 4), S('tablet', 'Tablet', 2)]} summary={(d) => `Mobile sessions total ${compact(sum(d, 'mobile'))} across the year.`}>{(d, s) => <BarChartView data={d} series={s} stacked />}</ChartCard>
        <ChartCard title="Traffic sources" description="Horizontal bars" data={trafficSources} series={[{ key: 'value', label: 'Visits', color: C[0] }]} height={260} summary={(d) => `${d[0].name} leads with ${d[0].value.toLocaleString()} visits.`}>{(d, s) => <BarChartView data={d} series={s} xKey="name" horizontal />}</ChartCard>
        <ChartCard title="Orders per day" description="Daily count for the selected range" ranges data={daily} series={[S('orders', 'Orders', 2)]} summary={(d) => `${n(sum(d, 'orders'))} orders in the selected period.`} height={260}>{(d, s) => <BarChartView data={d} series={s} xKey="label" />}</ChartCard>
      </Grid>
    ),
  },
  {
    id: 'line', title: 'Line chart', description: 'Precise trends and multi-series comparison.', keywords: 'revenue',
    render: () => (
      <ChartCard title="Revenue vs previous period" description="Select a range, click the legend to hide a series" ranges data={daily} series={[S('revenue', 'This period', 0), { key: 'previous', label: 'Previous period', color: 'var(--chart-muted)' }]} table={dailyTable([{ key: 'revenue', label: 'This period', fmt: money }, { key: 'previous', label: 'Previous period', fmt: money }])} summary={(d) => `Revenue totalled ${money(sum(d, 'revenue'))}, against ${money(sum(d, 'previous'))} in the previous period.`}>{(d, s) => <LineChartView data={d} series={s} fmt={moneyCompact} tipFmt={money} />}</ChartCard>
    ),
  },
  {
    id: 'pie', title: 'Pie & donut charts', description: 'Part-to-whole with ≤ 6 slices.', keywords: 'donut share',
    render: () => (
      <Grid cols="md:grid-cols-2">
        <ChartCard title="Traffic share" description="Pie" data={trafficSources} summary={(d) => `${d[0].name} is the largest source at ${Math.round((d[0].value / sum(d, 'value')) * 100)}%.`} height={300}>{(d) => <PieChartView data={d} />}</ChartCard>
        <ChartCard title="Traffic share" description="Donut with total" data={trafficSources} summary={(d) => `${sum(d, 'value').toLocaleString()} visits across ${d.length} channels.`} height={300}>{(d) => <PieChartView data={d} donut center={{ value: compact(sum(d, 'value')), label: 'Total visits' }} />}</ChartCard>
      </Grid>
    ),
  },
  {
    id: 'radar-radial', title: 'Radar & radial charts', description: 'Multi-metric comparison and goal progress.', keywords: 'spider goals',
    render: () => (
      <Grid cols="md:grid-cols-2">
        <ChartCard title="Product scorecard" description="Current vs previous quarter" data={skills} series={[S('current', 'Current', 0), { key: 'previous', label: 'Previous', color: 'var(--chart-axis)' }]} summary={(d) => `Security scores highest at ${d[3].current}.`} height={300}>{(d, s) => <RadarChartView data={d} series={s} />}</ChartCard>
        <ChartCard title="Quarterly goals" description="Percent of target" data={goals} summary={(d) => d.map((g) => `${g.name} ${g.value}%`).join(', ') + '.'} height={300}>{(d) => <RadialChartView data={d} />}</ChartCard>
      </Grid>
    ),
  },
  {
    id: 'composed', title: 'Composed chart', description: 'Bars and a line sharing one axis.', keywords: 'combo mixed',
    render: () => <ChartCard title="Revenue, expenses & profit" description="Bars for amounts, line for profit" data={monthly} series={FINANCE_SERIES} summary={(d) => `Profit rose from ${money(d[0].profit)} to ${money(d[d.length - 1].profit)}.`}>{(d, s) => <ComposedChartView data={d} series={s} />}</ChartCard>,
  },
  {
    id: 'scatter', title: 'Scatter chart', description: 'Relationship between two variables; bubble size adds a third.', keywords: 'correlation bubble',
    render: () => <ChartCard title="Ad spend vs conversions" description="Each dot is a campaign" data={scatter} summary={(d) => `${d.length} campaigns; conversions rise roughly in line with spend.`}>{(d) => <ScatterChartView data={d} />}</ChartCard>,
  },
  {
    id: 'funnel', title: 'Funnel chart', description: 'Conversion stages from visitor to paid customer.', keywords: 'conversion pipeline',
    render: () => <ChartCard title="Conversion funnel" description="Last 30 days" data={funnel} summary={(d) => `${Math.round((d[4].value / d[0].value) * 1000) / 10}% of visitors become paying customers.`} height={320}>{(d) => <FunnelChartView data={d} />}</ChartCard>,
  },
  {
    id: 'heatmap', title: 'Heatmap', description: 'Activity density by weekday and hour. Cells are focusable for keyboard users.', keywords: 'activity density calendar',
    render: () => <Card><CardHeader><div><CardTitle>Peak usage hours</CardTitle><CardDescription>Sessions by day and hour</CardDescription></div></CardHeader><CardContent><Heatmap data={heat} /><p className="mt-3 text-xs text-slate-500"><span className="font-semibold text-slate-700">Summary: </span>Weekday mid-day hours see the most activity; weekends are about half as busy.</p></CardContent></Card>,
  },
  {
    id: 'chart-states', title: 'Loading, empty & error states', description: 'Every chart card can display these states; Retry re-fetches.', keywords: 'skeleton failed',
    render: () => (
      <Grid cols="md:grid-cols-3">
        {['loading', 'empty', 'error'].map((s) => <ChartCard key={s} title={`${s[0].toUpperCase()}${s.slice(1)} state`} state={s} data={monthly} height={220}>{(d) => <BarChartView data={d} series={[S('revenue', 'Revenue', 0)]} />}</ChartCard>)}
      </Grid>
    ),
  },
]
