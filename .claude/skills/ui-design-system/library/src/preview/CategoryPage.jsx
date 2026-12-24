import { Link, useParams, Navigate } from 'react-router-dom'
import { ArrowRight, ExternalLink, Check } from 'lucide-react'
import { Section } from './kit.jsx'
import { byId, categories } from './registry.js'
import { Card, Badge, Button, Placeholder } from '../ui/base.jsx'
import { templates } from '../templates/shared.jsx'

export function CategoryPage() {
  const { cat } = useParams()
  const c = byId[cat]
  if (!c) return <Navigate to="/" replace />
  if (c.id === 'templates') return <TemplatesPage c={c} />
  const idx = categories.findIndex((x) => x.id === c.id)
  const next = categories[idx + 1]
  return (
    <>
      <PageHeader c={c} count={c.sections.length} />
      {c.sections.map((s) => { const R = s.render; return <Section key={s.id} id={s.id} title={s.title} description={s.description}><R /></Section> })}
      {next && <div className="mt-6 flex justify-end"><Button as={Link} to={`/${next.id}`} variant="outline" rightIcon={ArrowRight}>Next: {next.title}</Button></div>}
    </>
  )
}

function PageHeader({ c, count }) {
  return (
    <header className="mb-8 border-b border-slate-200 pb-8">
      <p className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-brand-600"><c.icon size={16} />Category {c.n} of 11</p>
      <h1 className="h-display !text-3xl sm:!text-4xl">{c.title}</h1>
      <p className="lead mt-3 max-w-3xl">{c.description}</p>
      {count > 0 && <p className="mt-4 text-sm text-slate-500">{count} component{count !== 1 && 's'} · interactive previews</p>}
    </header>
  )
}

const tinfo = {
  tools: { desc: 'A conversion-focused marketing site for a free-tools product, with a working word-counter tool, pricing, FAQ and contact form.', feats: ['Announcement bar & mega menu', 'Hero, categories & popular tools', 'Pricing, testimonials, FAQ', 'Newsletter, contact & cookie banner'], i: 0 },
  'user-admin': { desc: 'A customer-facing account dashboard with analytics, orders, billing, notifications, profile and settings pages.', feats: ['Collapsible sidebar & mobile drawer', 'Stats, charts & activity feed', 'Orders data table with filters', 'Billing, profile & settings'], i: 1 },
  storefront: { desc: 'A complete e-commerce experience: browse, filter, view product details, manage the cart and check out.', feats: ['Store header with live cart count', 'Filterable, sortable product grid', 'Product page with variants', 'Cart with promo code & 3-step checkout'], i: 2 },
  'super-admin': { desc: 'A platform-owner console for tenants, users, roles, revenue analytics, system health and the audit log.', feats: ['Platform KPIs, funnel & heatmap', 'Tenants & user management', 'RBAC permission matrix', 'System health trace & audit log'], i: 3 },
}
function TemplatesPage({ c }) {
  return (
    <>
      <PageHeader c={c} count={0} />
      <div className="grid gap-6 md:grid-cols-2">
        {templates.map((t) => {
          const i = tinfo[t.id]
          return (
            <Card key={t.id} interactive className="flex flex-col overflow-hidden">
              <Link to={t.path} aria-label={`Open ${t.name}`} className="group relative block aspect-[16/9] overflow-hidden bg-slate-100">
                <Placeholder i={i.i + 3} className="opacity-90" />
                <div className="absolute inset-4 rounded-lg bg-white/95 p-3 shadow-lg transition-transform duration-300 group-hover:scale-[1.02]" aria-hidden>
                  <div className="mb-2 flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-rose-300" /><span className="h-2 w-2 rounded-full bg-amber-300" /><span className="h-2 w-2 rounded-full bg-emerald-300" /><span className="ml-2 h-2 w-24 rounded bg-slate-200" /></div>
                  {t.id.includes('admin') ? <div className="flex h-[calc(100%-1.25rem)] gap-2"><div className="w-1/5 rounded bg-slate-100" /><div className="flex-1 space-y-2"><div className="grid grid-cols-4 gap-2">{[0, 1, 2, 3].map((n) => <div key={n} className="h-6 rounded bg-brand-100" />)}</div><div className="h-10 rounded bg-slate-100" /><div className="h-6 rounded bg-slate-100" /></div></div>
                    : <div className="space-y-2"><div className="h-10 rounded bg-brand-100" /><div className="grid grid-cols-4 gap-2">{[0, 1, 2, 3].map((n) => <div key={n} className="h-10 rounded bg-slate-100" />)}</div><div className="h-5 rounded bg-slate-100" /></div>}
                </div>
              </Link>
              <div className="flex flex-1 flex-col p-6">
                <h2 className="h3">{t.name}</h2>
                <p className="mt-2 text-sm text-slate-600">{i.desc}</p>
                <ul className="mt-4 space-y-1.5">{i.feats.map((f) => <li key={f} className="flex items-center gap-2 text-sm text-slate-700"><Check size={14} className="text-success-600" />{f}</li>)}</ul>
                <div className="mt-auto pt-6"><Button as={Link} to={t.path} rightIcon={ExternalLink}>Open template</Button></div>
              </div>
            </Card>
          )
        })}
      </div>
    </>
  )
}

export function Overview() {
  const total = categories.reduce((a, c) => a + c.sections.length, 0)
  return (
    <>
      <header className="mb-10 rounded-2xl bg-gradient-to-br from-brand-600 via-brand-700 to-violet-800 p-8 text-white sm:p-12">
        <Badge variant="outline" className="h-auto shrink whitespace-normal border-0 bg-white/15 py-1 text-white ring-white/30">React · Tailwind CSS · Lucide · Framer Motion</Badge>
        <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">Website UI Component & Design Preview Library</h1>
        <p className="mt-4 max-w-2xl text-lg text-[#e0e7ff]">A consistent design system, {total}+ interactive components and blocks, charts, and four full page templates — a visual reference for building websites, SaaS apps, dashboards and stores.</p>
        <div className="mt-8 flex flex-wrap gap-3"><Button as={Link} to="/design-system" size="lg" className="bg-[#ffffff] text-[#4338ca] hover:bg-[#eef2ff] active:bg-[#e0e7ff]" rightIcon={ArrowRight}>Explore the design system</Button><Button as={Link} to="/templates" size="lg" variant="ghost" className="text-white hover:bg-white/15 active:bg-white/25">View page templates</Button></div>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <Link key={c.id} to={`/${c.id}`} className="group rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between"><span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600 transition-colors group-hover:bg-brand-600 group-hover:text-white"><c.icon size={20} /></span><span className="text-sm font-semibold text-slate-500">{String(c.n).padStart(2, '0')}</span></div>
            <h2 className="mt-4 text-base font-semibold">{c.title}</h2><p className="mt-1 text-sm text-slate-600">{c.description}</p>
            <p className="mt-3 text-xs font-medium text-brand-600">{c.sections.length ? `${c.sections.length} previews` : '4 templates'} →</p>
          </Link>
        ))}
      </div>
    </>
  )
}
