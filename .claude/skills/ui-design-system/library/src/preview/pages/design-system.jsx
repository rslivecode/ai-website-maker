import { useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { Stage, Row, Grid, Swatch } from '../kit.jsx'
import { Button, Badge } from '../../ui/base.jsx'
import { Input } from '../../ui/forms.jsx'
import { ThemeSwitch } from '../../ui/theme.jsx'
import { Home, Search, Settings, Bell, User, Mail, Heart, Star } from 'lucide-react'

/** Swatch that measures its own rendered colours, so the ratio stays true in dark mode and after a rebrand. */
function Contrast({ children, className }) {
  const ref = useRef()
  const [ratio, setRatio] = useState(null)
  useEffect(() => {
    const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
    const lum = (color) => {
      ctx.fillStyle = color; ctx.fillRect(0, 0, 1, 1)
      const [r, g, b] = [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const measure = () => { const cs = getComputedStyle(ref.current), a = lum(cs.color), b = lum(cs.backgroundColor); setRatio((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) }
    measure()
    const theme = new MutationObserver(measure)
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => theme.disconnect()
  }, [])
  return <div ref={ref} className={cn('rounded-lg p-4', className)}>{children}<br /><span className="text-xs">{ratio ? `Contrast ${ratio.toFixed(1)} : 1 — ${ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'large text only'}` : 'Measuring contrast…'}</span></div>
}

const brand = { 50: '#eef2ff', 100: '#e0e7ff', 200: '#c7d2fe', 300: '#a5b4fc', 400: '#818cf8', 500: '#6366f1', 600: '#4f46e5', 700: '#4338ca', 800: '#3730a3', 900: '#312e81' }
const slate = { 50: '#f8fafc', 100: '#f1f5f9', 200: '#e2e8f0', 300: '#cbd5e1', 400: '#67768d', 500: '#586882', 600: '#475569', 700: '#334155', 800: '#1e293b', 900: '#0f172a' }

export const sections = [
  {
    id: 'colors', title: 'Colors', description: 'One brand hue, a slate neutral ramp, and four semantic colors. Click a swatch to copy its value.', keywords: 'palette brand slate semantic',
    render: () => (
      <>
        <Stage label="Brand (indigo)"><div className="grid grid-cols-5 gap-3 sm:grid-cols-10">{Object.entries(brand).map(([k, v]) => <Swatch key={k} name={`brand-${k}`} value={v} text={k < 400 ? 'text-slate-900' : 'text-white'} />)}</div></Stage>
        <Stage label="Neutral (slate)"><div className="grid grid-cols-5 gap-3 sm:grid-cols-10">{Object.entries(slate).map(([k, v]) => <Swatch key={k} name={`slate-${k}`} value={v} text={k < 400 ? 'text-slate-900' : 'text-white'} />)}</div></Stage>
        <Stage label="Semantic"><div className="grid grid-cols-2 gap-3 sm:grid-cols-4"><Swatch name="success-600" value="#047857" /><Swatch name="warning-600" value="#b45309" /><Swatch name="danger-600" value="#dc2626" /><Swatch name="info (sky-600)" value="#0284c7" /></div></Stage>
        <Stage label="Contrast guidance"><div className="grid gap-3 sm:grid-cols-3 text-sm">
          <Contrast className="bg-brand-600 text-white">White on brand-600</Contrast>
          <Contrast className="bg-slate-900 text-slate-100">Slate-100 on slate-900</Contrast>
          <Contrast className="border border-slate-200 bg-white text-slate-500">Slate-500 on white</Contrast></div></Stage>
      </>
    ),
  },
  {
    id: 'typography', title: 'Typography', description: 'Inter for UI text, JetBrains Mono for code. A six-step heading hierarchy plus body and caption styles.', keywords: 'font heading text',
    render: () => (
      <Stage><div className="space-y-5">
        {[['h-display', 'Display — 48/56 · Bold', 'Build faster with a shared system'], ['h1', 'H1 — 30/36 · Bold', 'Dashboard overview'], ['h2', 'H2 — 24/32 · Semibold', 'Recent activity'], ['h3', 'H3 — 20/28 · Semibold', 'Team members'], ['h4', 'H4 — 16/24 · Semibold', 'Card title']].map(([c, meta, txt]) => (
          <div key={c} className="grid gap-1 border-b border-slate-100 pb-4 sm:grid-cols-[14rem_1fr] sm:items-baseline"><span className="font-mono text-xs text-slate-500">.{c} · {meta}</span><p className={c}>{txt}</p></div>
        ))}
        <div className="grid gap-1 border-b border-slate-100 pb-4 sm:grid-cols-[14rem_1fr]"><span className="font-mono text-xs text-slate-500">.lead · 18/28 · Regular</span><p className="lead">Lead paragraphs introduce a section with slightly larger, softer text.</p></div>
        <div className="grid gap-1 border-b border-slate-100 pb-4 sm:grid-cols-[14rem_1fr]"><span className="font-mono text-xs text-slate-500">body · 14/20 · Regular</span><p className="text-sm text-slate-700">Body text is 14px with comfortable line-height. Use <strong>semibold</strong> for emphasis and <a className="text-brand-600 underline underline-offset-2" href="#!" onClick={(e) => e.preventDefault()}>links</a> in brand color.</p></div>
        <div className="grid gap-1 sm:grid-cols-[14rem_1fr]"><span className="font-mono text-xs text-slate-500">caption · 12/16 · Medium</span><p className="text-xs font-medium text-slate-500">Caption and helper text — last updated 2 hours ago</p></div>
      </div></Stage>
    ),
  },
  {
    id: 'spacing', title: 'Spacing, radius & elevation', description: 'A 4-px base spacing scale, four radii, and five shadow levels.', keywords: 'shadow border radius elevation space',
    render: () => (
      <>
        <Stage label="Spacing scale (4px base)"><div className="space-y-2">{[1, 2, 3, 4, 6, 8, 12, 16].map((n) => <div key={n} className="flex items-center gap-3 text-xs text-slate-500"><span className="w-32 shrink-0 whitespace-nowrap font-mono">space-{n} · {n * 4}px</span><span className="h-3 rounded bg-brand-500" style={{ width: n * 4 }} /></div>)}</div></Stage>
        <Stage label="Border radius"><Row className="gap-6">{[['sm', 'rounded-sm', '6px'], ['md', 'rounded-md', '8px — controls'], ['lg', 'rounded-lg', '12px'], ['xl', 'rounded-xl', '16px — cards'], ['full', 'rounded-full', 'pills']].map(([n, c, d]) => <div key={n} className="text-center"><div className={`h-16 w-16 border-2 border-brand-500 bg-brand-50 ${c}`} /><p className="mt-2 text-xs font-medium">{n}</p><p className="text-[11px] text-slate-500">{d}</p></div>)}</Row></Stage>
        <Stage label="Elevation" tone="muted"><div className="grid grid-cols-2 gap-6 sm:grid-cols-5">{['shadow-xs', 'shadow-sm', 'shadow-md', 'shadow-lg', 'shadow-xl'].map((s) => <div key={s} className={`flex h-20 items-center justify-center rounded-xl bg-white text-xs font-medium text-slate-600 ${s}`}>{s}</div>)}</div></Stage>
      </>
    ),
  },
  {
    id: 'controls', title: 'Control sizing', description: 'Buttons, inputs and selects share the same height scale so rows always align.', keywords: 'button size input height',
    render: () => (
      <Stage><div className="space-y-5">
        {[['sm', 32, 'sm'], ['md', 40, 'md'], ['lg', 44, 'lg']].map(([n, h, s]) => (
          <div key={n} className="grid items-center gap-3 sm:grid-cols-[6rem_auto_1fr_12rem]"><span className="font-mono text-xs text-slate-500">{n} · {h}px</span><Button size={s}>Button</Button><Input aria-label={`Input ${h}px`} className={n === 'sm' ? 'h-8' : n === 'lg' ? 'h-11' : ''} placeholder={`Input ${h}px`} /><Badge variant="brand">Badge 24px</Badge></div>
        ))}
        <p className="text-xs text-slate-500">Standard form controls use the <strong>md (40px)</strong> size. Use <strong>sm</strong> in dense tables and toolbars, <strong>lg</strong> for hero calls-to-action.</p>
      </div></Stage>
    ),
  },
  {
    id: 'icons', title: 'Iconography', description: 'Lucide icons at 16 / 20 / 24 px with 1.5–2px stroke. Always paired with a text label or aria-label.', keywords: 'lucide icon size',
    render: () => (
      <Stage><div className="space-y-4">{[16, 20, 24, 32].map((s) => <div key={s} className="flex items-center gap-5"><span className="w-12 font-mono text-xs text-slate-500">{s}px</span>{[Home, Search, Settings, Bell, User, Mail, Heart, Star].map((I, i) => <I key={i} size={s} className="text-slate-700" aria-hidden />)}</div>)}</div></Stage>
    ),
  },
  {
    id: 'breakpoints', title: 'Responsive breakpoints', description: 'Mobile-first. Layouts collapse from multi-column to single-column below the lg breakpoint.', keywords: 'responsive mobile tablet desktop',
    render: () => (
      <Stage><div className="grid gap-3 sm:grid-cols-5">{[['base', '0+', 'Phones'], ['sm', '640px', 'Large phones'], ['md', '768px', 'Tablets'], ['lg', '1024px', 'Laptops'], ['xl', '1280px', 'Desktops']].map(([n, w, d]) => <div key={n} className="rounded-lg border border-slate-200 p-3"><p className="font-mono text-sm font-semibold text-brand-700">{n}</p><p className="text-sm">{w}</p><p className="text-xs text-slate-500">{d}</p></div>)}</div></Stage>
    ),
  },
  {
    id: 'states', title: 'Interaction states', description: 'Every interactive control supports default, hover, focus, active, disabled, loading, success and error.', keywords: 'hover focus active disabled loading error success',
    render: () => (
      <Stage><div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-3"><p className="text-xs font-semibold uppercase text-slate-500">Buttons</p><Row><Button>Default</Button><Button className="bg-brand-700">Hover</Button><Button className="bg-brand-800">Active</Button><Button className="outline-2 outline-offset-2 outline-brand-600">Focus</Button><Button disabled>Disabled</Button><Button loading>Loading</Button></Row></div>
        <div className="space-y-3"><p className="text-xs font-semibold uppercase text-slate-500">Inputs</p><Input aria-label="Default" placeholder="Default" /><Input aria-label="Focus" placeholder="Focus" className="border-brand-600 ring-2 ring-brand-200" /><Input aria-label="Valid" defaultValue="valid@mail.com" valid /><Input aria-label="Invalid" defaultValue="not-an-email" invalid /><Input aria-label="Disabled" placeholder="Disabled" disabled /></div>
      </div></Stage>
    ),
  },
  {
    id: 'dark-mode', title: 'Dark mode', description: 'Every component and block follows the active theme. Your choice is saved and defaults to your OS setting.', keywords: 'theme light dark appearance toggle',
    render: () => (
      <Stage>
        <div className="space-y-5">
          <Row><ThemeSwitch /><span className="text-sm text-slate-500">Also available from the sun/moon button in the header.</span></Row>
          <Grid cols="sm:grid-cols-2 lg:grid-cols-4">
            {[['Page', 'bg-slate-50'], ['Surface', 'bg-white'], ['Muted fill', 'bg-slate-100'], ['Brand tint', 'bg-brand-50']].map(([n, c]) => (
              <div key={n} className={`rounded-xl border border-slate-200 p-4 ${c}`}><p className="text-sm font-semibold">{n}</p><p className="mt-1 text-xs text-slate-500">{c}</p></div>
            ))}
          </Grid>
          <Row><Button>Primary</Button><Button variant="outline">Outline</Button><Button variant="secondary">Secondary</Button><Badge variant="success">Success</Badge><Badge variant="warning">Warning</Badge><Badge variant="danger">Danger</Badge></Row>
          <p className="max-w-2xl text-sm text-slate-600">Implemented by remapping the slate, brand and semantic tokens under <code className="rounded bg-slate-100 px-1 font-mono text-xs">.dark</code> in <code className="rounded bg-slate-100 px-1 font-mono text-xs">index.css</code>, so no component needs its own dark styles. Charts read their grid and axis colors from CSS variables.</p>
        </div>
      </Stage>
    ),
  },
]
