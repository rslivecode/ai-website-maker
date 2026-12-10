import { useState, useMemo } from 'react'
import { Copy, Check, Type, Search } from 'lucide-react'
import { Button, Card, Badge } from '../ui/base.jsx'
import { Textarea, SearchInput } from '../ui/forms.jsx'
import { TemplateBar } from './shared.jsx'
import { AnnouncementBar, SiteHeader, SiteFooter, BackToTop, CookieBanner } from '../blocks/global.jsx'
import * as M from '../blocks/marketing.jsx'
import { Band, SectionHeader } from '../blocks/common.jsx'
import { ContactSection } from '../blocks/misc.jsx'

function TryATool() {
  const [t, setT] = useState('Design systems make teams faster. Try typing here and watch the counts update instantly!')
  const [copied, setCopied] = useState(false)
  const stats = useMemo(() => ({ chars: t.length, words: t.trim() ? t.trim().split(/\s+/).length : 0, sentences: (t.match(/[.!?]+/g) || []).length, read: Math.max(1, Math.round((t.trim() ? t.trim().split(/\s+/).length : 0) / 200 * 60)) }), [t])
  return (
    <Band tone="muted">
      <SectionHeader eyebrow="Try it now" title="Word & character counter" description="One of 150+ free tools — no sign-up needed." />
      <Card className="mx-auto max-w-3xl p-5 sm:p-6">
        <label htmlFor="tool-text" className="sr-only">Text to analyze</label>
        <Textarea id="tool-text" rows={6} value={t} onChange={(e) => setT(e.target.value)} />
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">{[['Characters', stats.chars], ['Words', stats.words], ['Sentences', stats.sentences], ['Read time', `${stats.read}s`]].map(([l, v]) => <div key={l} className="rounded-lg bg-slate-50 p-3 text-center"><dd className="text-2xl font-bold tabular-nums">{v}</dd><dt className="text-xs text-slate-500">{l}</dt></div>)}</dl>
        <div className="mt-4 flex justify-end gap-2"><Button variant="outline" onClick={() => setT('')}>Clear</Button><Button leftIcon={copied ? Check : Copy} onClick={() => { navigator.clipboard?.writeText(t).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1500) }}>{copied ? 'Copied!' : 'Copy text'}</Button></div>
      </Card>
    </Band>
  )
}

export default function ToolsSite() {
  return (
    <div className="bg-white">
      <TemplateBar current="tools" />
      <AnnouncementBar />
      <SiteHeader sticky />
      <main>
        <M.Hero variant="centered" />
        <M.TrustedBy />
        <M.Categories />
        <M.PopularTools />
        <TryATool />
        <M.HowItWorks />
        <M.Features />
        <M.Stats />
        <M.Testimonials />
        <M.Pricing />
        <M.FAQ />
        <M.BlogLatest />
        <M.CTA />
        <M.Newsletter />
        <ContactSection />
      </main>
      <SiteFooter />
      <BackToTop />
    </div>
  )
}
