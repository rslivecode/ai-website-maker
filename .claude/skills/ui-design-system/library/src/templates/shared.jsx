import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Menu } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { Button, Avatar } from '../ui/base.jsx'
import { Sidebar } from '../ui/nav.jsx'
import { Sheet } from '../ui/overlays.jsx'
import { DashboardHeader } from '../blocks/dashboard.jsx'
import { Logo } from '../blocks/common.jsx'
import { BackToTop } from '../blocks/global.jsx'
import { useTheme } from '../lib/theme.js'
import { Moon, Sun, User, Settings, HelpCircle } from 'lucide-react'

export const templates = [
  { id: 'tools', path: '/templates/tools', name: 'Main Tools Website', short: 'Tools site' },
  { id: 'user-admin', path: '/templates/user-admin', name: 'User Admin Panel', short: 'User admin' },
  { id: 'storefront', path: '/templates/storefront', name: 'Storefront Website', short: 'Storefront' },
  { id: 'super-admin', path: '/templates/super-admin', name: 'Super Admin Panel', short: 'Super admin' },
]

/** Thin bar shown on top of every template: back link and quick switcher. */
export function TemplateBar({ current }) {
  const [theme, , toggle] = useTheme()
  useEffect(() => { window.scrollTo({ top: 0 }) }, [])
  return (
    <div className="sticky top-0 z-50 flex h-10 items-center justify-between gap-3 bg-slate-900 px-3 text-xs text-slate-200 sm:px-4">
      <Link to="/templates" className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-medium hover:bg-white/10"><ArrowLeft size={14} />Back to library</Link>
      <nav aria-label="Templates" className="flex items-center gap-1 overflow-x-auto">
        {templates.map((t) => <Link key={t.id} to={t.path} aria-current={t.id === current ? 'page' : undefined} className={cn('whitespace-nowrap rounded-md px-2.5 py-1 font-medium', t.id === current ? 'bg-[#ffffff] text-[#0f172a]' : 'hover:bg-white/10')}>{t.short}</Link>)}
      </nav>
      <button type="button" onClick={toggle} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} aria-pressed={theme === 'dark'} className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md hover:bg-white/10">{theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}</button>
    </div>
  )
}

/** Application shell shared by both admin templates. */
export function AdminShell({ current, brand, sections, pages, user, defaultPage }) {
  const [page, setPage] = useState(defaultPage || sections[0].items[0].label)
  const [drawer, setDrawer] = useState(false)
  const scroller = useRef()
  const pick = (l) => { setPage(l); setDrawer(false); scroller.current?.scrollTo({ top: 0 }) }
  const footer = (c) => <div className="flex items-center gap-3"><Avatar name={user.name} size="sm" status="online" />{!c && <div className="min-w-0 text-sm"><p className="truncate font-medium">{user.name}</p><p className="truncate text-xs text-slate-500">{user.role}</p></div>}</div>
  const accountMenu = [
    ...[['Profile', User], ['Settings', Settings], ['Help', HelpCircle]].filter(([l]) => pages[l]).map(([label, icon]) => ({ label, icon, onSelect: () => pick(label) })),
    { separator: true }, { label: 'Sign out', destructive: true },
  ]
  return (
    <div className="flex h-dvh flex-col bg-slate-50">
      <TemplateBar current={current} />
      <div className="flex min-h-0 flex-1">
        <Sidebar className="hidden h-full lg:flex" brand={brand} sections={sections} active={page} onSelect={pick} footer={footer} />
        <Sheet open={drawer} onClose={() => setDrawer(false)} side="left" title="Navigation" className="!w-72"><div className="-m-5 h-[calc(100%+2.5rem)]"><Sidebar className="h-full w-full border-0" collapsible={false} brand={brand} sections={sections} active={page} onSelect={pick} footer={footer} /></div></Sheet>
        <div className="flex min-w-0 flex-1 flex-col">
          <DashboardHeader title={page} user={user} menuItems={accountMenu} />
          <button type="button" aria-label="Open navigation" onClick={() => setDrawer(true)} className="fixed bottom-4 left-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg lg:hidden"><Menu size={20} /></button>
          <main ref={scroller} className="relative flex-1 overflow-y-auto p-4 sm:p-6" tabIndex={-1}>
            <div className="mx-auto max-w-7xl space-y-6">{pages[page]}</div>
          </main>
        </div>
      </div>
    </div>
  )
}
