import { useState, useId } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Check, X, Play, Zap, Shield, BarChart3, Globe, Layers, Clock, Users, Code2, Palette, Headphones, Rocket, Lock, BadgeCheck, Award, RotateCcw, Quote, Wrench, FileText, Image as ImageIcon, Calculator, QrCode, Type, Link2, FileCode, Minimize2, Search, Sparkles, TrendingUp, Heart, Mail } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { Button, Badge, Card, Avatar, AvatarGroup, Placeholder, Progress, AspectRatio } from '../ui/base.jsx'
import { Field, Input, Textarea, ToggleGroup } from '../ui/forms.jsx'
import { RatingInput } from '../ui/flow.jsx'
import { Accordion, Dialog, SlideDots, useToast } from '../ui/overlays.jsx'
import { A } from '../ui/nav.jsx'
import { Band, SectionHeader, Stars, ProductCard, useEmailForm } from './common.jsx'
import { products } from '../data/sample.js'

/* ───────── Hero ───────── */
export function Hero({ variant = 'split' }) {
  const signup = useEmailForm()
  if (variant === 'centered') return (
    <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 via-white to-white py-20 sm:py-28">
      <div className="container-page text-center">
        <Badge variant="brand" className="mb-6"><Sparkles size={12} aria-hidden />Version 3.0 is here</Badge>
        <h1 className="h-display mx-auto max-w-3xl">Everything you need to launch, in one place</h1>
        <p className="lead mx-auto mt-6 max-w-2xl">Dozens of free tools and templates that help you create, convert and ship — no sign-up required.</p>
        <form {...signup.form} className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row"><Input placeholder="Enter your work email" aria-label="Work email" {...signup.input} /><Button type="submit" className="shrink-0">Start free</Button></form>
        {signup.error && <p id={signup.errId} role="alert" className="mt-2 text-sm text-danger-600">{signup.error}</p>}
        {signup.done && <p role="status" className="mt-2 text-sm font-medium text-success-700">Thanks! Check your inbox to continue.</p>}
        <p className="mt-3 text-sm text-slate-500">Free 14-day trial · No credit card required</p>
      </div>
    </section>
  )
  return (
    <section className="overflow-hidden bg-gradient-to-br from-brand-50 via-white to-sky-50 py-16 sm:py-24">
      <div className="container-page grid items-center gap-12 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <Badge variant="brand" className="mb-5">Trusted by 12,000+ teams</Badge>
          <h1 className="h-display">Build better products, <span className="text-brand-600">faster than ever</span></h1>
          <p className="lead mt-5 max-w-xl">A complete toolkit of components, templates and workflows so your team can focus on what makes your product unique.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Button size="lg" rightIcon={ArrowRight}>Get started free</Button><Button size="lg" variant="outline" leftIcon={Play}>Watch demo</Button></div>
          <div className="mt-8 flex items-center gap-3 text-sm text-slate-600"><AvatarGroup names={['Amelia Hart', 'Daniel Okafor', 'Priya Raman', 'Sofia Alvarez', 'Kenji W']} /><div><Stars value={4.9} /><p>4.9/5 from 2,300+ reviews</p></div></div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, delay: 0.1 }} className="relative">
          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
            <div className="rounded-xl bg-slate-50 p-3 sm:p-4"><div className="mb-4 flex items-center justify-between"><div className="h-3 w-24 rounded bg-slate-200" /><div className="flex gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-rose-300" /><span className="h-2.5 w-2.5 rounded-full bg-amber-300" /><span className="h-2.5 w-2.5 rounded-full bg-emerald-300" /></div></div>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">{['Revenue', 'Users', 'Growth'].map((l, i) => <div key={l} className="rounded-lg bg-white p-2.5 shadow-xs sm:p-3"><p className="text-xs text-slate-500">{l}</p><p className="font-bold sm:text-lg">{['$48.2k', '12.4k', '+18%'][i]}</p></div>)}</div>
              <div className="mt-3 flex h-32 items-end gap-2 rounded-lg bg-white p-3 shadow-xs">{[40, 62, 48, 80, 66, 92, 74, 100].map((h, i) => <motion.div key={i} initial={{ height: 0 }} animate={{ height: `${h}%` }} transition={{ delay: 0.3 + i * 0.05 }} className="flex-1 rounded-t bg-brand-500" />)}</div></div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/* ───────── Features / Services / Benefits / Why choose us ───────── */
const feats = [[Zap, 'Lightning fast', 'Optimized for speed with sub-second load times.'], [Shield, 'Secure by default', 'SOC 2 compliant with end-to-end encryption.'], [BarChart3, 'Actionable insights', 'Real-time analytics to guide every decision.'], [Globe, 'Global scale', 'Deployed on a worldwide edge network.'], [Palette, 'Fully customizable', 'Tailor every detail to match your brand.'], [Headphones, '24/7 support', 'Real humans ready to help, any time.']]
export function Features({ variant = 'grid' }) {
  return (
    <Band>
      <SectionHeader eyebrow="Features" title="Everything you need to succeed" description="Powerful features designed to help your team move faster and deliver more." />
      {variant === 'grid' ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{feats.map(([I, t, d], i) => (
          <motion.div key={t} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
            <Card interactive className="h-full p-6"><span className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><I size={22} aria-hidden /></span><h3 className="h4">{t}</h3><p className="mt-2 text-sm text-slate-600">{d}</p></Card></motion.div>))}</div>
      ) : (
        <div className="grid items-center gap-10 lg:grid-cols-2"><div className="space-y-6">{feats.slice(0, 4).map(([I, t, d]) => <div key={t} className="flex gap-4"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white"><I size={20} /></span><div><h3 className="h4">{t}</h3><p className="mt-1 text-sm text-slate-600">{d}</p></div></div>)}</div><div className="aspect-[4/3] overflow-hidden rounded-2xl shadow-lg"><Placeholder i={0} icon={Layers} /></div></div>
      )}
    </Band>
  )
}
export function FeaturedSection() {
  return (
    <Band tone="muted">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div className="aspect-[4/3] overflow-hidden rounded-2xl shadow-lg"><Placeholder i={1} icon={Rocket} /></div>
        <div><Badge variant="brand">Featured</Badge><h2 className="h1 mt-4">Launch in days, not months</h2><p className="lead mt-4">Our guided workflow turns an idea into a live product with built-in best practices at every step.</p>
          <ul className="mt-6 space-y-3">{['Drag-and-drop builder', 'One-click deployment', 'Automatic performance optimization'].map((x) => <li key={x} className="flex items-center gap-3 text-slate-700"><span className="flex h-5 w-5 items-center justify-center rounded-full bg-success-50 text-success-600"><Check size={12} strokeWidth={3} /></span>{x}</li>)}</ul>
          <Button className="mt-8" rightIcon={ArrowRight}>Explore the feature</Button></div>
      </div>
    </Band>
  )
}
export function Services() {
  const s = [[Code2, 'Web development', 'Custom, responsive websites built on modern stacks.', 'From $2,400'], [Palette, 'UI/UX design', 'Research-led design systems and prototypes.', 'From $1,800'], [TrendingUp, 'Growth marketing', 'SEO, content and paid campaigns that convert.', 'From $1,200'], [Wrench, 'Maintenance', 'Ongoing updates, monitoring and support.', 'From $300/mo']]
  return (
    <Band>
      <SectionHeader eyebrow="Services" title="How we can help" description="End-to-end services for every stage of your digital journey." />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{s.map(([I, t, d, p]) => <Card key={t} interactive className="flex flex-col p-6"><span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><I size={24} /></span><h3 className="h4">{t}</h3><p className="mt-2 flex-1 text-sm text-slate-600">{d}</p><p className="mt-4 text-sm font-semibold text-slate-900">{p}</p><A className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline">Learn more <ArrowRight size={14} /></A></Card>)}</div>
    </Band>
  )
}
export function ProductsSection() {
  return (
    <Band tone="muted">
      <SectionHeader eyebrow="Products" title="Our product suite" description="Pick the tools that fit your workflow." action={undefined} />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{products.slice(0, 4).map((p) => <ProductCard key={p.id} p={p} />)}</div>
    </Band>
  )
}
export function Categories() {
  const c = [[Code2, 'Developer', 42, 'from-indigo-500 to-violet-500'], [FileText, 'Documents', 36, 'from-sky-500 to-cyan-500'], [ImageIcon, 'Image tools', 28, 'from-emerald-500 to-teal-500'], [Calculator, 'Calculators', 24, 'from-amber-500 to-orange-500'], [Type, 'Text tools', 31, 'from-rose-500 to-pink-500'], [Lock, 'Security', 18, 'from-[#475569] to-[#1e293b]']]
  return (
    <Band>
      <SectionHeader eyebrow="Browse" title="Explore by category" description="Find the right tool for the job in seconds." />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">{c.map(([I, t, n, g]) => <A key={t} className="group flex flex-col items-center rounded-xl border border-slate-200 bg-white p-5 text-center transition-shadow hover:shadow-md"><span className={cn('mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br text-white transition-transform group-hover:scale-110', g)}><I size={22} /></span><span className="text-sm font-semibold">{t}</span><span className="text-xs text-slate-500">{n} tools</span></A>)}</div>
    </Band>
  )
}
export function PopularTools() {
  const t = [[Minimize2, 'Image Compressor', 'Reduce file size without losing quality', '2.1M'], [QrCode, 'QR Code Generator', 'Create custom QR codes instantly', '1.8M'], [FileText, 'PDF Merge', 'Combine multiple PDFs into one', '1.4M'], [Calculator, 'Loan Calculator', 'Estimate monthly payments', '980k'], [FileCode, 'JSON Formatter', 'Beautify and validate JSON', '860k'], [Link2, 'URL Shortener', 'Short, trackable links', '720k']]
  return (
    <Band tone="muted">
      <SectionHeader eyebrow="Popular" title="Most-used tools this month" action={<Button variant="outline" rightIcon={ArrowRight}>View all tools</Button>} align="left" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{t.map(([I, n, d, u], i) => <Card key={n} interactive className="flex items-center gap-4 p-4"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><I size={22} /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-x-2 gap-y-1"><h3 className="text-sm font-semibold">{n}</h3>{i < 2 && <Badge variant="warning">Hot</Badge>}</div><p className="mt-0.5 text-sm text-slate-500">{d}</p></div><p className="shrink-0 text-right text-xs text-slate-500"><Users size={14} className="ml-auto" aria-hidden />{u}<span className="sr-only"> users</span></p></Card>)}</div>
    </Band>
  )
}
export function HowItWorks() {
  const s = [[Search, 'Choose a tool', 'Browse the library or search for exactly what you need.'], [Zap, 'Add your input', 'Upload a file or paste your content — no sign-up.'], [Check, 'Get results', 'Download or share your result in a single click.']]
  return (
    <Band>
      <SectionHeader eyebrow="How it works" title="Three simple steps" />
      <ol className="grid gap-8 md:grid-cols-3">{s.map(([I, t, d], i) => (
        <li key={t} className="relative text-center">
          <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-white shadow-md ring-4 ring-brand-50">
            <I size={24} aria-hidden />
            <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-[11px] font-bold text-brand-700 shadow-xs ring-1 ring-brand-200">{i + 1}</span>
          </span>
          {i < s.length - 1 && <span className="absolute left-[calc(50%+3rem)] top-7 hidden w-[calc(100%-2.5rem)] border-t-2 border-dashed border-brand-200 md:block" aria-hidden />}
          <h3 className="h4 mt-5">{t}</h3><p className="mx-auto mt-2 max-w-xs text-sm text-slate-600">{d}</p>
        </li>))}</ol>
    </Band>
  )
}
export function Benefits() {
  return (
    <Band tone="muted">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div><SectionHeader align="left" eyebrow="Benefits" title="Work smarter, not harder" description="Teams save an average of 12 hours every week after switching." className="!mb-6" />
          <div className="space-y-5">{[['Save time', 'Automate repetitive work.', 82], ['Reduce errors', 'Built-in validation everywhere.', 94], ['Boost revenue', 'Convert more visitors.', 67]].map(([t, d, v]) => <div key={t}><div className="mb-1 flex justify-between text-sm"><span className="font-semibold">{t}</span><span className="text-slate-500">{d}</span></div><Progress value={v} size="sm" /></div>)}</div></div>
        <div className="grid grid-cols-2 gap-4">{[[Clock, '12h', 'saved weekly'], [TrendingUp, '+38%', 'productivity'], [Heart, '97%', 'satisfaction'], [Users, '12k+', 'teams']].map(([I, v, l]) => <Card key={l} className="p-5"><I size={20} className="text-brand-600" /><p className="mt-3 text-3xl font-bold">{v}</p><p className="text-sm text-slate-500">{l}</p></Card>)}</div>
      </div>
    </Band>
  )
}
export function WhyChooseUs() {
  return (
    <Band tone="dark">
      <SectionHeader eyebrow="Why choose us" title={<span className="text-white">Built different, on purpose</span>} description={<span className="text-slate-300">We obsess over the details so you don't have to.</span>} />
      <div className="grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-2 lg:grid-cols-4">{[[BadgeCheck, 'Proven track record', '10+ years of experience'], [Shield, 'Enterprise security', 'ISO 27001 & SOC 2'], [Headphones, 'Dedicated support', 'Avg. response in 4 min'], [Rocket, 'Rapid delivery', 'Ship in weeks, not months']].map(([I, t, d]) => <div key={t} className="bg-slate-900 p-6"><I className="text-brand-300" size={24} /><h3 className="mt-4 text-base font-semibold text-white">{t}</h3><p className="mt-1 text-sm text-slate-300">{d}</p></div>)}</div>
    </Band>
  )
}

/* ───────── Stats ───────── */
export function Stats({ tone = 'brand' }) {
  return (
    <Band tone={tone} className="!py-14">
      <dl className="grid grid-cols-2 gap-8 text-center lg:grid-cols-4">{[['12,000+', 'Active customers'], ['99.99%', 'Uptime SLA'], ['4.9/5', 'Average rating'], ['150+', 'Countries served']].map(([v, l]) => <div key={l}><dd className="text-4xl font-bold tracking-tight">{v}</dd><dt className="mt-1 text-sm font-medium">{l}</dt></div>)}</dl>
    </Band>
  )
}

/* ───────── Testimonials & reviews ───────── */
const quotes = [
  ['We cut our release cycle in half. The components are polished and consistent — our designers love it.', 'Amelia Hart', 'Head of Design, Northwind'],
  ['The best investment we made this year. Support is fast and genuinely helpful.', 'Daniel Okafor', 'CTO, Brightlabs'],
  ['Accessible, fast and beautiful out of the box. It saved us months of work.', 'Priya Raman', 'Founder, Lumen HQ'],
]
export function Testimonials() {
  const [i, setI] = useState(0)
  const [q, n, r] = quotes[i]
  return (
    <Band tone="muted">
      <div className="mx-auto max-w-3xl text-center">
        <Quote className="mx-auto text-brand-300" size={40} aria-hidden />
        <motion.figure key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}><blockquote className="mt-4 text-xl font-medium leading-relaxed text-slate-900 sm:text-2xl">“{q}”</blockquote><figcaption className="mt-6 flex items-center justify-center gap-3"><Avatar name={n} size="lg" /><span className="text-left"><span className="block font-semibold">{n}</span><span className="text-sm text-slate-500">{r}</span></span></figcaption></motion.figure>
        <SlideDots className="mt-6" count={quotes.length} index={i} onPick={setI} label={(k) => `Testimonial ${k}`} />
      </div>
    </Band>
  )
}
export function CustomerReviews({ compact }) {
  const toast = useToast()
  const [mine, setMine] = useState([]), [helpful, setHelpful] = useState([]), [reported, setReported] = useState([])
  const [writing, setWriting] = useState(false), [form, setForm] = useState({ rating: 0, name: '', title: '', text: '' }), [tried, setTried] = useState(false)
  const err = (k) => (tried && !form[k].trim() ? 'This field is required.' : undefined)
  const submit = () => {
    setTried(true)
    if (!form.rating || !form.name.trim() || !form.title.trim() || !form.text.trim()) return
    setMine([[form.name.trim(), form.rating, form.title.trim(), form.text.trim(), 'New review'], ...mine])
    setWriting(false); setTried(false); setForm({ rating: 0, name: '', title: '', text: '' })
    toast({ variant: 'success', title: 'Thanks for your review' })
  }
  const rv = [...mine, ['Sofia Alvarez', 5, 'Fantastic quality', 'Setup took ten minutes and the results were instant. Highly recommend.', 'Verified buyer'], ['Kenji Watanabe', 4, 'Great, with minor gaps', 'Love the design. Would like more export options in the free plan.', 'Verified buyer'], ['Hannah Becker', 5, 'Worth every penny', 'The team went above and beyond when we had questions.', 'Verified buyer']]
  const dist = [[5, 78], [4, 14], [3, 5], [2, 2], [1, 1]]
  return (
    <Band className={compact ? '!p-0' : ''}>
      <div className="grid gap-10 grid-cols-1 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <div><h2 className="h2">Customer reviews</h2><div className="mt-3 flex items-end gap-3"><span className="text-5xl font-bold">4.8</span><div className="pb-1"><Stars value={4.8} size={18} /><p className="text-sm text-slate-500">Based on 1,284 reviews</p></div></div>
          <div className="mt-5 space-y-2">{dist.map(([s, p]) => <div key={s} className="flex items-center gap-3 text-sm"><span className="w-8 text-slate-600">{s} ★</span><Progress value={p} size="sm" className="flex-1" /><span className="w-9 text-right text-slate-500">{p}%</span></div>)}</div><Button variant="outline" className="mt-6 w-full" onClick={() => setWriting(true)}>Write a review</Button></div>
        <ul className="divide-y divide-slate-200">{rv.map(([n, s, t, b, v]) => { const id = n + t, liked = helpful.includes(id), flagged = reported.includes(id), base = v === 'New review' ? 0 : 12; return <li key={id} className="py-6 first:pt-0"><div className="flex items-center gap-3"><Avatar name={n} /><div><p className="text-sm font-semibold">{n}</p><p className="flex items-center gap-1 text-xs text-success-600"><BadgeCheck size={12} />{v}</p></div><div className="ml-auto"><Stars value={s} /></div></div><h3 className="mt-3 text-sm font-semibold">{t}</h3><p className="mt-1 text-sm leading-relaxed text-slate-600">{b}</p><div className="-ml-3 mt-2 flex gap-1"><Button variant="ghost" size="sm" className={liked ? 'text-brand-700' : 'text-slate-600'} aria-pressed={liked} onClick={() => setHelpful(liked ? helpful.filter((x) => x !== id) : [...helpful, id])}>Helpful ({base + (liked ? 1 : 0)})</Button><Button variant="ghost" size="sm" className="text-slate-600" disabled={flagged} onClick={() => { setReported([...reported, id]); toast({ variant: 'info', title: 'Review reported', description: 'Our team will take a look.' }) }}>{flagged ? 'Reported' : 'Report'}</Button></div></li> })}</ul>
      </div>
      <Dialog open={writing} onClose={() => setWriting(false)} title="Write a review" footer={<><Button variant="outline" onClick={() => setWriting(false)}>Cancel</Button><Button onClick={submit}>Submit review</Button></>}>
        <div className="space-y-4">
          <div><p className="mb-1.5 text-sm font-medium">Your rating</p><RatingInput label="Your rating" value={form.rating} onChange={(rating) => setForm({ ...form, rating })} />{tried && !form.rating && <p role="alert" className="mt-1.5 text-xs text-danger-600">Choose a star rating.</p>}</div>
          <Field label="Name" required error={err('name')}><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Title" required error={err('title')}><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          <Field label="Review" required error={err('text')}><Textarea rows={4} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} /></Field>
        </div>
      </Dialog>
    </Band>
  )
}
export function TrustedBy() {
  return (
    <Band className="!py-12 border-y border-slate-200">
      <p className="mb-8 text-center text-sm font-medium text-slate-500">Trusted by teams at leading companies</p>
      <ul className="grid grid-cols-2 items-center gap-x-8 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">{[['Northwind', Globe], ['Brightlabs', Zap], ['Lumen HQ', Sparkles], ['Fjordworks', Layers], ['Kitebox', Shield], ['Orbit', Rocket]].map(([n, I]) => <li key={n} className="flex items-center justify-center gap-2 whitespace-nowrap text-lg font-semibold text-slate-500"><I size={20} className="shrink-0" aria-hidden />{n}</li>)}</ul>
    </Band>
  )
}

/* ───────── Pricing ───────── */
export const plans = [
  { id: 'starter', name: 'Starter', m: 0, y: 0, desc: 'For individuals exploring.', features: ['3 projects', '1 GB storage', 'Community support', 'Basic analytics'] },
  { id: 'pro', name: 'Pro', m: 29, y: 24, desc: 'For growing teams.', popular: true, features: ['Unlimited projects', '100 GB storage', 'Priority support', 'Advanced analytics', 'Custom domains'] },
  { id: 'enterprise', name: 'Enterprise', m: 99, y: 82, desc: 'For large organizations.', features: ['Everything in Pro', 'Unlimited storage', 'Dedicated manager', 'SSO & audit logs', '99.99% SLA'] },
]
export function Pricing({ onSelect }) {
  const [yearly, setYearly] = useState(true)
  const toast = useToast()
  return (
    <Band tone="muted">
      <SectionHeader eyebrow="Pricing" title="Simple, transparent pricing" description="Start free, upgrade when you're ready. Cancel anytime." />
      <div className="mb-10 flex justify-center"><ToggleGroup label="Billing period" value={yearly ? 'y' : 'm'} onChange={(v) => v && setYearly(v === 'y')} items={[{ value: 'm', text: 'Monthly', label: 'Monthly' }, { value: 'y', text: 'Yearly · save 17%', label: 'Yearly' }]} /></div>
      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-3">{plans.map((p) => (
        <Card key={p.id} className={cn('relative flex flex-col p-6', p.popular && 'border-brand-600 shadow-lg ring-1 ring-brand-600 lg:-my-3 lg:py-9')}>
          {p.popular && <Badge variant="solid" className="absolute -top-3 left-1/2 -translate-x-1/2">Most popular</Badge>}
          <h3 className="h3">{p.name}</h3><p className="mt-1 text-sm text-slate-500">{p.desc}</p>
          <p className="mt-5 flex items-baseline gap-1"><span className="text-4xl font-bold">${yearly ? p.y : p.m}</span><span className="text-slate-500">/month</span></p>
          <p className="h-5 text-xs text-slate-500">{yearly && p.y ? `Billed $${p.y * 12} yearly` : ''}</p>
          <Button variant={p.popular ? 'primary' : 'outline'} className="mt-4 w-full" onClick={() => { onSelect?.(p); toast({ variant: 'success', title: `${p.name} selected` }) }}>{p.m ? 'Start free trial' : 'Get started'}</Button>
          <ul className="mt-6 space-y-3 text-sm">{p.features.map((f) => <li key={f} className="flex items-center gap-2.5 text-slate-700"><Check size={16} className="shrink-0 text-success-600" />{f}</li>)}</ul>
        </Card>))}</div>
    </Band>
  )
}
export function PricingComparison() {
  const rows = [['Projects', '3', 'Unlimited', 'Unlimited'], ['Storage', '1 GB', '100 GB', 'Unlimited'], ['Team members', '1', '10', 'Unlimited'], ['Custom domains', false, true, true], ['Advanced analytics', false, true, true], ['SSO & SAML', false, false, true], ['Audit logs', false, false, true], ['Support', 'Community', 'Priority', 'Dedicated']]
  const cell = (v) => v === true ? <Check size={18} className="mx-auto text-success-600" aria-label="Included" /> : v === false ? <X size={18} className="mx-auto text-slate-300" aria-label="Not included" /> : v
  return (
    <Band>
      <SectionHeader title="Compare plans" description="A detailed look at what's included." />
      <div tabIndex={0} role="region" aria-label="Plan comparison" className="scroll-thin overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-xs sm:text-sm"><caption className="sr-only">Plan comparison</caption>
          <thead><tr className="bg-slate-100"><th scope="col" className="bg-slate-100 px-3 py-4 text-left font-semibold sm:px-4 text-slate-600">Features</th>{plans.map((p) => <th scope="col" key={p.id} className={cn('px-1.5 py-4 text-center font-semibold sm:px-4', p.popular && 'bg-brand-50')}><span className="block text-sm font-semibold sm:text-base">{p.name}</span><span className="text-xs font-normal text-slate-500">${p.m}/mo</span></th>)}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r[0]} className="border-t border-slate-100"><th scope="row" className="bg-white px-3 py-4 text-left font-medium sm:px-4 text-slate-700">{r[0]}</th>{r.slice(1).map((v, i) => <td key={i} className={cn('px-1.5 py-4 text-center text-slate-600 sm:px-4', i === 1 && 'bg-brand-50/40')}>{cell(v)}</td>)}</tr>)}</tbody></table>
      </div>
    </Band>
  )
}

/* ───────── FAQ ───────── */
export const faqs = [
  { title: 'Can I try before I buy?', content: 'Yes — every paid plan includes a 14-day free trial with full access. No credit card required.' },
  { title: 'How does billing work?', content: 'You can pay monthly or yearly. Yearly plans save about 17%. Invoices are emailed automatically.' },
  { title: 'Can I change or cancel my plan?', content: 'Absolutely. Upgrade, downgrade or cancel anytime from your account settings; changes apply on the next billing cycle.' },
  { title: 'Do you offer discounts for non-profits?', content: 'We offer 30% off for registered non-profits and educational institutions. Contact our sales team.' },
  { title: 'Is my data secure?', content: 'All data is encrypted in transit and at rest. We are SOC 2 Type II certified and GDPR compliant.' },
]
export function FAQ() {
  return (
    <Band>
      <div className="mx-auto max-w-3xl"><SectionHeader eyebrow="FAQ" title="Frequently asked questions" description="Can't find what you're looking for? Our team is happy to help." /><Accordion items={faqs} defaultOpen={[0]} /></div>
    </Band>
  )
}

/* ───────── Blog ───────── */
export const posts = [
  { t: 'Designing accessible forms that convert', c: 'Design', d: 'Nov 28, 2026', r: '6 min', a: 'Amelia Hart' },
  { t: 'A practical guide to design tokens', c: 'Engineering', d: 'Nov 21, 2026', r: '9 min', a: 'Daniel Okafor' },
  { t: 'What we learned shipping to 10,000 teams', c: 'Company', d: 'Nov 14, 2026', r: '5 min', a: 'Priya Raman' },
]
export function BlogLatest() {
  return (
    <Band tone="muted">
      <SectionHeader eyebrow="Blog" title="Latest articles" align="left" action={<Button variant="outline" rightIcon={ArrowRight}>All articles</Button>} />
      <div className="grid gap-6 md:grid-cols-3">{posts.map((p, i) => <Card key={p.t} interactive className="flex flex-col overflow-hidden"><div className="aspect-video"><Placeholder i={i + 2} icon={ImageIcon} /></div><div className="flex flex-1 flex-col items-start p-5"><Badge variant="brand">{p.c}</Badge><h3 className="mt-3 text-lg font-semibold leading-snug"><A className="hover:text-brand-700">{p.t}</A></h3><div className="mt-auto flex items-center gap-3 pt-4 text-xs text-slate-500"><Avatar name={p.a} size="sm" /><p><span className="block text-sm font-medium text-slate-900">{p.a}</span>{p.d} · {p.r}</p></div></div></Card>)}</div>
    </Band>
  )
}

/* ───────── CTA / Newsletter / Trust badges ───────── */
export function CTA() {
  return (
    <Band>
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-violet-700 px-6 py-14 text-center text-white sm:px-12">
        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10" aria-hidden /><div className="absolute -bottom-16 -left-10 h-56 w-56 rounded-full bg-white/10" aria-hidden />
        <h2 className="relative text-3xl font-bold tracking-tight sm:text-4xl">Ready to get started?</h2><p className="relative mx-auto mt-3 max-w-xl text-white/85">Join 12,000+ teams already building with Acme. Free for 14 days.</p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-3"><Button size="lg" className="bg-[#ffffff] text-[var(--color-brand-700)] hover:bg-[#f1f5f9] active:bg-[#e2e8f0]">Start free trial</Button><Button size="lg" variant="ghost" className="border border-white/40 bg-white/5 text-white hover:border-white/80 hover:bg-white/5 active:bg-transparent">Talk to sales</Button></div>
      </div>
    </Band>
  )
}
export function Newsletter() {
  const [email, setEmail] = useState('')
  const [st, setSt] = useState('idle')
  const errId = useId()
  const submit = (e) => { e.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(email)) return setSt('error'); setSt('loading'); setTimeout(() => setSt('done'), 1000) }
  return (
    <Band tone="muted" className="!py-14">
      <div className="mx-auto grid max-w-4xl items-center gap-6 md:grid-cols-2">
        <div><h2 className="h2">Stay in the loop</h2><p className="mt-2 text-slate-600">Product updates and design tips, once a month. Unsubscribe anytime.</p></div>
        {st === 'done' ? <div role="status" className="flex items-center gap-3 rounded-lg border border-emerald-200 bg-success-50 p-4 text-success-700"><Check size={20} /><span className="text-sm font-medium">You're subscribed! Check your inbox to confirm.</span></div> : (
          <form onSubmit={submit} noValidate><div className="flex flex-col gap-3 sm:flex-row"><div className="flex-1"><Input type="email" placeholder="you@company.com" aria-label="Email address" value={email} onChange={(e) => { setEmail(e.target.value); setSt('idle') }} invalid={st === 'error'} aria-describedby={st === 'error' ? errId : undefined} aria-invalid={st === 'error' || undefined} /></div><Button type="submit" loading={st === 'loading'} leftIcon={Mail}>Subscribe</Button></div>{st === 'error' && <p id={errId} role="alert" className="mt-2 text-sm text-danger-600">Please enter a valid email address.</p>}</form>)}
      </div>
    </Band>
  )
}
export function TrustBadges() {
  return (
    <Band className="!py-10 border-y border-slate-200"><ul className="grid grid-cols-2 gap-6 md:grid-cols-4">{[[Shield, 'SSL secured', '256-bit encryption'], [Lock, 'Privacy first', 'GDPR compliant'], [Award, 'Award winning', 'Best SaaS 2026'], [RotateCcw, '30-day refund', 'No questions asked']].map(([I, t, d]) => <li key={t} className="flex items-center gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700"><I size={20} /></span><div><p className="text-sm font-semibold">{t}</p><p className="text-xs text-slate-500">{d}</p></div></li>)}</ul></Band>
  )
}

/* ───────── Gallery with lightbox ───────── */
export function Gallery() {
  const [sel, setSel] = useState(null)
  const spans = ['col-span-2 row-span-2', '', '', '', '', 'col-span-2', '', '']   // fills every row at 2 and at 4 columns
  return (
    <Band>
      <SectionHeader eyebrow="Gallery" title="Our work in pictures" description="Click any image to enlarge." />
      <div className="grid auto-rows-[10rem] grid-cols-2 gap-3 md:grid-cols-4">{spans.map((s, i) => <button key={i} type="button" aria-label={`Open image ${i + 1}`} onClick={() => setSel(i)} className={cn('group relative overflow-hidden rounded-xl', s)}><div className="h-full w-full transition-transform duration-300 group-hover:scale-105"><Placeholder i={i} icon={ImageIcon} /></div><span className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/20" /></button>)}</div>
      <Dialog open={sel !== null} onClose={() => setSel(null)} size="lg" title={`Image ${(sel ?? 0) + 1} of ${spans.length}`} footer={<><Button variant="outline" onClick={() => setSel((sel + spans.length - 1) % spans.length)}>Previous</Button><Button onClick={() => setSel((sel + 1) % spans.length)}>Next</Button></>}><div className="mb-3 aspect-video overflow-hidden rounded-lg"><Placeholder i={sel ?? 0} icon={ImageIcon} /></div></Dialog>
    </Band>
  )
}

/* ───────── Video section ───────── */
export function VideoSection() {
  const [playing, setPlaying] = useState(false)
  return (
    <Band tone="muted">
      <div className="mx-auto max-w-4xl"><SectionHeader eyebrow="See it in action" title="Product tour in 2 minutes" />
        <AspectRatio ratio={16 / 9} className="rounded-2xl shadow-xl">
          {playing ? <div className="flex h-full flex-col items-center justify-center bg-slate-900 text-white"><motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 1.6 }} className="mb-4 h-3 w-3 rounded-full bg-rose-500" /><p className="text-sm">Playing demo… (placeholder player)</p><Button variant="outline" size="sm" className="mt-4 border-white/30 bg-transparent text-white hover:bg-white/10" onClick={() => setPlaying(false)}>Stop</Button></div>
            : <button type="button" aria-label="Play product tour video" onClick={() => setPlaying(true)} className="group relative block h-full w-full"><Placeholder i={0} /><span className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/30"><span className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-brand-600 shadow-xl transition-transform group-hover:scale-110"><Play size={32} className="ml-1 fill-current" /></span></span></button>}
        </AspectRatio></div>
    </Band>
  )
}
