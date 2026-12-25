import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Menu, ArrowUp, ChevronDown, ChevronRight, Zap, BarChart3, MessageSquare, Shield, Code2, BookOpen, Cookie, Sparkles, Phone, Mail, MapPin, Globe, Rss, AtSign, Video } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { Button } from '../ui/base.jsx'
import { Switch } from '../ui/forms.jsx'
import { NavigationMenu, A } from '../ui/nav.jsx'
import { Sheet } from '../ui/overlays.jsx'
import { Logo } from './common.jsx'

/* ───────── Announcement bar ───────── */
export function AnnouncementBar({ children = <><span className="font-semibold">New:</span> Automations 2.0 is live — build workflows in minutes.</>, cta = 'Learn more', dismissible = true }) {
  const [open, setOpen] = useState(true)
  if (!open) return <div className="flex h-10 items-center justify-center bg-slate-50 text-sm"><Button size="sm" variant="link" onClick={() => setOpen(true)}>Show announcement</Button></div>
  return (
    <section aria-label="Announcement" className="relative bg-brand-600 px-10 py-2.5 text-center text-sm text-white">
      <span>{children}</span> <A className="ml-1 inline-flex items-center gap-1 font-semibold underline underline-offset-2">{cta}<ChevronRight size={14} /></A>
      {dismissible && <button type="button" aria-label="Dismiss announcement" onClick={() => setOpen(false)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 hover:bg-white/15"><X size={16} /></button>}
    </section>
  )
}

const mega = (
  <div className="grid w-[36rem] max-w-[90vw] grid-cols-[1fr_1fr_12rem] gap-2">
    <div className="col-span-2 grid grid-cols-2 gap-1">
      {[[Zap, 'Automations', 'Workflows on autopilot'], [BarChart3, 'Analytics', 'Know your customers'], [MessageSquare, 'Messaging', 'In-app chat & email'], [Shield, 'Security', 'SSO & audit logs'], [Code2, 'Developer API', 'REST & webhooks'], [BookOpen, 'Integrations', '120+ connected apps']].map(([I, t, d]) => (
        <A key={t} className="flex gap-3 rounded-lg p-3 hover:bg-slate-50"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><I size={18} aria-hidden /></span><span><span className="block text-sm font-medium text-slate-900">{t}</span><span className="block text-xs text-slate-500">{d}</span></span></A>
      ))}
    </div>
    <div className="rounded-lg bg-gradient-to-br from-brand-600 to-violet-600 p-4 text-white"><Sparkles size={20} /><p className="mt-3 text-sm font-semibold">What’s new</p><p className="mt-1 text-xs text-white/80">See everything we shipped this quarter.</p><A className="mt-3 inline-block text-xs font-semibold underline">Read changelog</A></div>
  </div>
)
const simple = (items) => <ul className="w-60">{items.map((x) => <li key={x}><A className="block rounded-lg p-3 text-sm hover:bg-slate-50">{x}</A></li>)}</ul>

export const mainNav = [{ label: 'Product', panel: mega }, { label: 'Solutions', panel: simple(['For startups', 'For enterprise', 'For agencies']) }, { label: 'Pricing' }, { label: 'Resources', panel: simple(['Blog', 'Guides', 'Help center', 'Changelog']) }]

/* ───────── Site header w/ mega menu + mobile drawer ───────── */
export function SiteHeader({ nav = mainNav, sticky, cta = 'Get started', links = ['Product', 'Solutions', 'Pricing', 'Resources', 'Company'], navLabel, className }) {
  const [open, setOpen] = useState(false)
  return (
    <header className={cn('@container z-30 border-b border-slate-200 bg-white/90 backdrop-blur', sticky && 'sticky top-0', className)}>
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-8"><Logo /><div className="hidden @3xl:block"><NavigationMenu label={navLabel} items={nav} /></div></div>
        <div className="hidden items-center gap-2 @3xl:flex"><Button variant="ghost">Sign in</Button><Button>{cta}</Button></div>
        <Button variant="ghost" size="icon" className="@3xl:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu size={20} /></Button>
      </div>
      <MobileNavDrawer open={open} onClose={() => setOpen(false)} links={links} />
    </header>
  )
}

/* ───────── Mobile navigation drawer ───────── */
export function MobileNavDrawer({ open, onClose, links }) {
  const [exp, setExp] = useState(null)
  const sub = ['Overview', 'Features', 'Integrations', 'Changelog']
  return (
    <Sheet open={open} onClose={onClose} side="left" title="Menu" footer={<><Button variant="outline" className="flex-1">Sign in</Button><Button className="flex-1">Get started</Button></>}>
      <nav aria-label="Mobile">
        <ul className="space-y-1">
          {links.map((l, i) => (
            <li key={l}>
              <button type="button" aria-expanded={exp === i} onClick={() => setExp(exp === i ? null : i)} className="flex h-11 w-full items-center justify-between rounded-md px-3 text-sm font-medium text-slate-800 hover:bg-slate-100">{l}<ChevronDown size={16} className={cn('transition-transform', exp === i && 'rotate-180')} /></button>
              <AnimatePresence initial={false}>{exp === i && <motion.ul initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">{sub.map((s) => <li key={s}><A className="block rounded-md py-2 pl-6 text-sm text-slate-600 hover:bg-slate-50">{s}</A></li>)}</motion.ul>}</AnimatePresence>
            </li>
          ))}
        </ul>
      </nav>
    </Sheet>
  )
}

/* ───────── Footer ───────── */
export function SiteFooter({ minimal, dark = true }) {
  const cols = { Product: ['Features', 'Integrations', 'Pricing', 'Changelog'], Company: ['About', 'Careers', 'Blog', 'Press'], Resources: ['Docs', 'Help center', 'Community', 'Status'], Legal: ['Privacy', 'Terms', 'Security', 'Cookies'] }
  const social = [[Rss, 'Blog'], [AtSign, 'Social'], [Video, 'Video'], [Globe, 'Website']]
  return (
    <footer className={cn(dark ? 'bg-slate-900 text-slate-300' : 'border-t border-slate-200 bg-white text-slate-600')}>
      {/* pb-20 leaves room for the fixed BackToTop button under the last row */}
      <div className={cn('container-page', minimal ? 'py-12' : 'pb-20 pt-12')}>
        {!minimal && (
          <div className="grid gap-10 lg:grid-cols-[1.4fr_2.6fr]">
            <div className="max-w-sm"><Logo light={dark} /><p className="mt-4 text-sm leading-relaxed opacity-90">Tools and templates that help teams ship polished products, faster.</p>
              <ul className="mt-5 space-y-2 text-sm opacity-90"><li className="flex items-center gap-2"><Mail size={14} />hello@acme.io</li><li className="flex items-center gap-2"><Phone size={14} />+1 (415) 555-0132</li><li className="flex items-center gap-2"><MapPin size={14} />548 Market St, San Francisco</li></ul></div>
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">{Object.entries(cols).map(([h, l]) => <nav key={h} aria-label={h}><h3 className={cn('text-sm font-semibold', dark ? 'text-white' : 'text-slate-900')}>{h}</h3><ul className="mt-4 space-y-2.5">{l.map((x) => <li key={x}><A className="inline-flex min-h-6 items-center text-sm opacity-90 hover:underline hover:opacity-100">{x}</A></li>)}</ul></nav>)}</div>
          </div>
        )}
        <div className={cn('flex flex-col items-center justify-between gap-4 sm:flex-row', !minimal && 'mt-10 border-t pt-6', dark ? 'border-white/10' : 'border-slate-200')}>
          <p className="text-sm opacity-90">© 2026 Acme, Inc. All rights reserved.</p>
          <ul className="flex gap-2">{social.map(([I, l]) => <li key={l}><A aria-label={l} className={cn('flex h-10 w-10 items-center justify-center rounded-full', dark ? 'hover:bg-white/10' : 'hover:bg-slate-100')}><I size={16} /></A></li>)}</ul>
        </div>
      </div>
    </footer>
  )
}

/* ───────── Back to top ───────── */
export function BackToTop({ scrollEl, force }) {
  const [show, setShow] = useState(!!force)
  useEffect(() => {
    if (force) return
    const el = scrollEl?.current || window
    const h = () => setShow((scrollEl?.current ? scrollEl.current.scrollTop : window.scrollY) > 400)
    el.addEventListener('scroll', h, { passive: true }); h()
    return () => el.removeEventListener('scroll', h)
  }, [scrollEl, force])
  return (
    <AnimatePresence>
      {show && <motion.button type="button" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} aria-label="Back to top" onClick={() => (scrollEl?.current || window).scrollTo({ top: 0, behavior: 'smooth' })} className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg ring-1 ring-white/30 hover:bg-slate-700', !force && 'fixed bottom-6 right-6 z-40')}><ArrowUp size={18} /></motion.button>}
    </AnimatePresence>
  )
}

/* ───────── Cookie consent ───────── */
export function CookieBanner({ inline, onDone }) {
  const [state, setState] = useState('banner') // banner | prefs | closed
  const [prefs, setPrefs] = useState({ analytics: true, marketing: false })
  if (state === 'closed') return <div className="p-4 text-center"><Button variant="outline" size="sm" onClick={() => setState('banner')}>Show cookie banner again</Button></div>
  const close = () => { setState('closed'); onDone?.() }
  return (
    <div role="region" aria-label="Cookie consent" className={cn('w-full max-w-lg rounded-xl border border-slate-200 bg-white p-5 shadow-xl', !inline && 'fixed bottom-4 left-4 z-50 m-0')}>
      <div className="flex gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700"><Cookie size={18} /></span>
        <div className="flex-1"><h2 className="text-base font-semibold">We value your privacy</h2><p className="mt-1 text-sm text-slate-600">We use cookies to improve your experience and analyze traffic. Choose which cookies to allow.</p>
          {state === 'prefs' && <div className="mt-4 space-y-3 rounded-lg bg-slate-50 p-3"><Switch label="Essential" description="Required for the site to work" checked disabled onChange={() => {}} /><Switch label="Analytics" checked={prefs.analytics} onChange={(v) => setPrefs({ ...prefs, analytics: v })} /><Switch label="Marketing" checked={prefs.marketing} onChange={(v) => setPrefs({ ...prefs, marketing: v })} /></div>}
          <div className="mt-4 flex flex-wrap gap-2">{state === 'banner' ? <><Button size="sm" onClick={close}>Accept all</Button><Button size="sm" variant="outline" onClick={close}>Reject non-essential</Button><Button size="sm" variant="ghost" onClick={() => setState('prefs')}>Customize</Button></> : <><Button size="sm" onClick={close}>Save preferences</Button><Button size="sm" variant="ghost" onClick={() => setState('banner')}>Back</Button></>}</div>
        </div></div>
    </div>
  )
}
