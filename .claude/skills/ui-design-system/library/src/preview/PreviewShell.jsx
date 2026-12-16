import { useState, useEffect, useRef } from 'react'
import { NavLink, Link, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Menu, Search, X, Layers, Command, ChevronRight, Home } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { Button, Kbd, Badge, EmptyState } from '../ui/base.jsx'
import { CommandMenu } from '../ui/nav.jsx'
import { Sheet } from '../ui/overlays.jsx'
import { ThemeToggle } from '../ui/theme.jsx'
import { categories, search, byId } from './registry.js'

function SideNav({ onNavigate, activeSection }) {
  const { cat } = useParams()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const results = search(q)
  const go = (c, id) => { nav(id ? `/${c}/${id}` : `/${c}`); setQ(''); onNavigate?.() }
  const current = byId[cat]
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-slate-200 px-5">
        <Link to="/" onClick={onNavigate} className="flex items-center gap-2.5 font-bold text-slate-900"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white"><Layers size={18} /></span>UI Library</Link>
        <Badge variant="brand" className="ml-auto">v1.0</Badge><ThemeToggle className="-mr-2" />
      </div>
      <div className="shrink-0 p-3">
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search components…" aria-label="Search the library" className="h-10 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-200" />
        </div>
      </div>
      <nav aria-label="Library" className="scroll-thin flex-1 overflow-y-auto px-3 pb-6">
        {q ? (
          <div role="region" aria-live="polite" aria-label="Search results">
            <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">{results.length} result{results.length !== 1 && 's'}</p>
            {results.length === 0 ? <EmptyState compact icon={Search} title="No matches" description="Try “button”, “chart” or “checkout”." /> : (
              <ul className="space-y-0.5">{results.map((r) => <li key={`${r.cat}-${r.id}`}><button type="button" onClick={() => go(r.cat, r.id)} className="w-full rounded-md px-2.5 py-2 text-left hover:bg-slate-100"><span className="block text-sm font-medium text-slate-900">{r.title}</span><span className="block text-xs text-slate-500">{r.catTitle}</span></button></li>)}</ul>
            )}
          </div>
        ) : (
          <ul className="space-y-0.5">
            <li><NavLink to="/" end onClick={onNavigate} className={({ isActive }) => cn('flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm font-medium', isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100')}><Home size={16} />Overview</NavLink></li>
            {categories.map((c) => {
              const on = cat === c.id
              return (
                <li key={c.id}>
                  <NavLink to={`/${c.id}`} onClick={onNavigate} className={cn('flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm font-medium', on ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100')} aria-current={on ? 'page' : undefined}>
                    <c.icon size={16} aria-hidden /><span className="flex-1">{c.title}</span><span className="text-xs text-slate-400">{c.n}</span>
                  </NavLink>
                  {on && c.sections.length > 0 && (
                    <ul className="my-1 ml-[1.15rem] space-y-0.5 border-l border-slate-200 pl-2.5">
                      {c.sections.map((s) => <li key={s.id}><button type="button" onClick={() => go(c.id, s.id)} aria-current={activeSection === s.id ? 'location' : undefined} className={cn('block w-full truncate rounded-md px-2 py-1.5 text-left text-[13px]', activeSection === s.id ? 'bg-slate-100 font-medium text-slate-900' : 'text-slate-500 hover:text-slate-900')}>{s.title}</button></li>)}
                    </ul>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </nav>
      <div className="shrink-0 border-t border-slate-200 p-3 text-xs text-slate-500"><span className="flex items-center gap-1.5"><Kbd>Ctrl</Kbd><Kbd>K</Kbd> quick search</span></div>
    </div>
  )
}

export default function PreviewShell() {
  const [drawer, setDrawer] = useState(false)
  const [cmd, setCmd] = useState(false)
  const [active, setActive] = useState(null)
  const nav = useNavigate()
  const { pathname } = useLocation()
  const { cat, section } = useParams()

  useEffect(() => {
    const h = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setCmd((o) => !o) } }
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h)
  }, [])

  // scroll to anchor or top when the route changes
  useEffect(() => {
    if (section) { const t = setTimeout(() => document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80); return () => clearTimeout(t) }
    window.scrollTo({ top: 0 })
  }, [cat, section])

  // scroll-spy: the active section is the last one whose top has passed the header line
  useEffect(() => {
    setActive(null)
    let raf
    const update = () => {
      const els = [...document.querySelectorAll('main section[id]')]
      let cur = null
      for (const el of els) { if (el.getBoundingClientRect().top <= 120) cur = el.id; else break }
      setActive(cur)
    }
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update) }
    const t = setTimeout(update, 300)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { clearTimeout(t); cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll) }
  }, [cat])

  const groups = categories.map((c) => ({ title: c.title, items: [{ label: c.title, icon: c.icon, onSelect: () => nav(`/${c.id}`) }, ...c.sections.map((s) => ({ label: s.title, icon: c.icon, onSelect: () => nav(`/${c.id}/${s.id}`) }))] }))

  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only z-[300] rounded bg-white p-3 focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:shadow-lg">Skip to content</a>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-slate-200 lg:block"><SideNav activeSection={active} /></aside>
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:hidden">
        <Button variant="ghost" size="icon" aria-label="Open navigation" onClick={() => setDrawer(true)}><Menu size={20} /></Button>
        <span className="font-bold">UI Library</span>
        <ThemeToggle className="ml-auto" /><Button variant="ghost" size="icon" aria-label="Search" onClick={() => setCmd(true)}><Search size={18} /></Button>
      </header>
      <Sheet open={drawer} onClose={() => setDrawer(false)} side="left" title="UI Library" className="!w-80"><div className="-m-5 h-[calc(100vh-5rem)]"><SideNav activeSection={active} onNavigate={() => setDrawer(false)} /></div></Sheet>
      <div className="lg:pl-72">
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-[90rem] px-4 py-8 sm:px-6 sm:py-10 xl:px-8 focus:outline-none">
          <Outlet />
        </main>
      </div>
      <CommandMenu open={cmd} onClose={() => setCmd(false)} groups={groups} placeholder="Search every component, block and chart…" />
    </div>
  )
}
