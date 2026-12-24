import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Mail, Phone, MapPin, Clock, Send, Check, Search, CreditCard, Shield, Users, Settings, Rocket, HelpCircle, FileText, Camera, Download, Home, ArrowLeft, RefreshCw, Wrench, Heart, Target, Globe, ThumbsUp, ThumbsDown, Calendar, Bookmark, Share2, Image as ImageIcon, Bell, Trash2, Inbox, MessageSquare, ChevronRight, AlertTriangle } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { Button, Badge, Avatar, Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Placeholder, Progress, Separator, Alert, EmptyState, Item, MarkerDot, Marker } from '../ui/base.jsx'
import { Field, Input, Textarea, DropSelect, Switch, SearchInput } from '../ui/forms.jsx'
import { Tabs, A, Breadcrumb } from '../ui/nav.jsx'
import { AlertDialog, Accordion, useToast } from '../ui/overlays.jsx'
import { Band, SectionHeader } from './common.jsx'
import { posts, plans, faqs } from './marketing.jsx'
import { Table, THead, TH, TR, TD } from '../ui/data.jsx'

/* ───────── Contact ───────── */
export function ContactForm() {
  const toast = useToast()
  const [v, setV] = useState({ name: '', email: '', topic: '', msg: '' })
  const [err, setErr] = useState({})
  const [st, setSt] = useState('idle')
  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (!v.name.trim()) er.name = 'Please tell us your name.'
    if (!/^\S+@\S+\.\S+$/.test(v.email)) er.email = 'Enter a valid email address.'
    if (!v.topic) er.topic = 'Choose a topic.'
    if (v.msg.trim().length < 10) er.msg = 'Message must be at least 10 characters.'
    setErr(er); if (Object.keys(er).length) return
    setSt('loading'); setTimeout(() => { setSt('done'); toast({ variant: 'success', title: 'Message sent', description: "We'll reply within one business day." }) }, 1100)
  }
  if (st === 'done') return <Card className="flex flex-col items-center p-10 text-center"><span className="flex h-14 w-14 items-center justify-center rounded-full bg-success-50 text-success-600"><Check size={28} /></span><h3 className="h3 mt-4">Thanks, {v.name.split(' ')[0]}!</h3><p className="mt-2 text-slate-600">Your message is on its way. We'll reply to {v.email} shortly.</p><Button variant="outline" className="mt-6" onClick={() => { setSt('idle'); setV({ name: '', email: '', topic: '', msg: '' }) }}>Send another</Button></Card>
  return (
    <Card className="p-6 sm:p-8"><form onSubmit={submit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Full name" required error={err.name}><Input autoComplete="name" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field><Field label="Email" required error={err.email}><Input type="email" autoComplete="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} /></Field></div>
      <Field label="Topic" required error={err.topic}><DropSelect placeholder="Select a topic…" options={['Sales enquiry', 'Technical support', 'Billing', 'Partnerships']} value={v.topic} onChange={(e) => setV({ ...v, topic: e.target.value })} /></Field>
      <Field label="Message" required error={err.msg}><Textarea rows={5} maxLength={500} value={v.msg} onChange={(e) => setV({ ...v, msg: e.target.value })} placeholder="How can we help?" /></Field>
      <Button type="submit" size="lg" className="w-full" loading={st === 'loading'} leftIcon={Send}>Send message</Button>
    </form></Card>
  )
}
export function ContactInfo() {
  return (
    <div className="space-y-4">{[[Mail, 'Email us', 'hello@acme.io', 'We reply within 24 hours'], [Phone, 'Call us', '+1 (415) 555-0132', 'Mon–Fri, 9am–6pm PT'], [MapPin, 'Visit us', '548 Market St, San Francisco', 'CA 94104, USA'], [Clock, 'Support hours', '24/7 for Enterprise', 'Standard: weekdays']].map(([I, t, v, d]) => <Item key={t} icon={I} title={t} description={<><span className="font-medium text-slate-800">{v}</span> · {d}</>} />)}
      <div className="relative h-44 overflow-hidden rounded-xl border border-slate-200 bg-slate-100"><div className="absolute inset-0 bg-[linear-gradient(var(--chart-grid)_1px,transparent_1px),linear-gradient(90deg,var(--chart-grid)_1px,transparent_1px)] [background-size:24px_24px]" /><div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg"><MapPin size={20} /></span></div><span className="absolute bottom-2 left-3 text-xs text-slate-500">Map placeholder</span></div></div>
  )
}
export const ContactSection = () => <Band><SectionHeader eyebrow="Contact" title="Get in touch" description="Questions, feedback or partnership ideas? We'd love to hear from you." /><div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_1fr]"><ContactForm /><ContactInfo /></div></Band>

/* ───────── About / Team ───────── */
export function AboutUs() {
  return (
    <Band>
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div><Badge variant="brand">Our story</Badge><h2 className="h1 mt-4">We help teams build products people love</h2><p className="lead mt-4">Founded in 2016, Acme started as a small design studio. Today we serve 12,000+ teams around the world.</p><p className="mt-4 text-slate-600">We believe great software is accessible, fast and considerate. Everything we make is guided by that belief.</p>
          <dl className="mt-8 grid grid-cols-3 gap-6">{[['10+', 'Years'], ['85', 'Team members'], ['40', 'Countries']].map(([v, l]) => <div key={l}><dd className="text-3xl font-bold text-brand-600">{v}</dd><dt className="text-sm text-slate-500">{l}</dt></div>)}</dl></div>
        <div className="grid grid-cols-2 gap-4"><div className="aspect-[3/4] overflow-hidden rounded-2xl"><Placeholder i={0} icon={Users} /></div><div className="mt-8 aspect-[3/4] overflow-hidden rounded-2xl"><Placeholder i={1} icon={Rocket} /></div></div>
      </div>
      <div className="mt-16 grid gap-6 md:grid-cols-3">{[[Heart, 'Customer first', 'Every decision starts with the people who use our product.'], [Target, 'Craft & quality', 'We sweat the details because details compound.'], [Globe, 'Open & inclusive', 'Diverse perspectives make better products.']].map(([I, t, d]) => <Card key={t} className="p-6"><span className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><I size={22} /></span><h3 className="h4 mt-4">{t}</h3><p className="mt-2 text-sm text-slate-600">{d}</p></Card>)}</div>
    </Band>
  )
}
export function TeamMembers() {
  const t = [['Amelia Hart', 'CEO & Co-founder'], ['Daniel Okafor', 'CTO'], ['Priya Raman', 'Head of Design'], ['Marcus Lindqvist', 'VP Engineering'], ['Sofia Alvarez', 'Head of Growth'], ['Kenji Watanabe', 'Lead Developer'], ['Hannah Becker', 'Customer Success'], ['Omar Haddad', 'Product Manager']]
  return (
    <Band tone="muted"><SectionHeader eyebrow="Team" title="Meet the people behind Acme" description="A small, passionate team spread across four continents." />
      <div className="grid grid-cols-2 gap-6 md:grid-cols-4">{t.map(([n, r], i) => <motion.div key={n} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 4) * 0.05 }} className="group text-center"><div className="mx-auto aspect-square w-full max-w-[12rem] overflow-hidden rounded-2xl"><div className="h-full w-full transition-transform duration-300 group-hover:scale-105"><Placeholder i={i} text={n.split(" ").map((w) => w[0]).join("")} /></div></div><h3 className="mt-4 text-base font-semibold">{n}</h3><p className="text-sm text-slate-500">{r}</p></motion.div>)}</div></Band>
  )
}

/* ───────── Subscription management ───────── */
export function SubscriptionManagement() {
  const [cancel, setCancel] = useState(false)
  const [plan, setPlan] = useState('pro')
  const [cancelled, setCancelled] = useState(false)
  const toast = useToast()
  const invoices = [['INV-3041', 'Nov 1, 2026', 29, 'Delivered'], ['INV-2974', 'Oct 1, 2026', 29, 'Delivered'], ['INV-2910', 'Sep 1, 2026', 29, 'Delivered']]
  return (
    <div className="space-y-6">
      {cancelled && <Alert variant="warning" title="Your subscription will end on Dec 31" action={<Button size="sm" variant="outline" onClick={() => setCancelled(false)}>Resume subscription</Button>}>You'll keep access until then.</Alert>}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2"><CardHeader><div><CardTitle>Current plan</CardTitle><CardDescription>Your subscription renews on Dec 31, 2026.</CardDescription></div><Badge variant={cancelled ? 'warning' : 'success'} dot>{cancelled ? 'Ending' : 'Active'}</Badge></CardHeader>
          <CardContent><p className="flex items-baseline gap-1"><span className="text-4xl font-bold">${plans.find((p) => p.id === plan).m}</span><span className="text-slate-500">/month · {plans.find((p) => p.id === plan).name} plan</span></p><div className="mt-6 space-y-4"><Progress label="Seats used" value={70} showValue /><Progress label="Storage (72 / 100 GB)" value={72} tone="warning" showValue /></div></CardContent>
          <CardFooter className="flex-wrap"><Button variant="outline" onClick={() => setPlan(plan === 'pro' ? 'enterprise' : 'pro')}>{plan === 'pro' ? 'Upgrade to Enterprise' : 'Downgrade to Pro'}</Button><Button variant="ghost" className="text-danger-600 hover:bg-danger-50" disabled={cancelled} onClick={() => setCancel(true)}>Cancel subscription</Button></CardFooter></Card>
        <Card><CardHeader><div><CardTitle>Payment method</CardTitle></div></CardHeader><CardContent><Item icon={CreditCard} title="Visa •••• 4242" description="Expires 08/2028" /><Button variant="outline" size="sm" className="mt-3 w-full" onClick={() => toast({ variant: 'info', title: 'Update payment method' })}>Update</Button><p className="mt-4 text-xs text-slate-500">Billing email: billing@acme.io</p></CardContent></Card>
      </div>
      <Card><CardHeader><CardTitle>Billing history</CardTitle></CardHeader><CardContent><Table caption="Invoices"><THead><tr><TH>Invoice</TH><TH>Date</TH><TH>Status</TH><TH className="text-right">Amount</TH><TH><span className="sr-only">Download</span></TH></tr></THead><tbody>{invoices.map(([id, d, a]) => <TR key={id}><TD className="font-mono text-xs">{id}</TD><TD>{d}</TD><TD><Badge variant="success" dot>Paid</Badge></TD><TD className="text-right tabular-nums">${a}.00</TD><TD className="text-right"><Button variant="ghost" size="icon-sm" aria-label={`Download ${id}`} onClick={() => toast({ variant: 'success', title: `${id} download started` })}><Download size={16} /></Button></TD></TR>)}</tbody></Table></CardContent></Card>
      <AlertDialog open={cancel} onClose={() => setCancel(false)} destructive title="Cancel your subscription?" description="You'll lose access to Pro features at the end of your billing period. You can resume anytime before then." confirmText="Yes, cancel" cancelText="Keep subscription" onConfirm={() => setCancelled(true)} />
    </div>
  )
}

/* ───────── Profile & settings ───────── */
export function UserProfile() {
  const [following, setFollowing] = useState(false)
  return (
    <Card className="overflow-hidden"><div className="h-32 bg-gradient-to-r from-brand-500 via-violet-500 to-fuchsia-500" />
      <div className="px-6 pb-6"><div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4"><div className="-mt-12 w-fit"><Avatar name="Amelia Hart" size="2xl" className="rounded-full ring-4 ring-white" status="online" /></div><div className="sm:pt-3"><h2 className="h2">Amelia Hart</h2><p className="text-sm text-slate-500">Product Designer · Lisbon, Portugal</p></div></div><div className="flex gap-2"><Button variant="outline">Message</Button><Button variant={following ? 'outline' : 'primary'} aria-pressed={following} onClick={() => setFollowing(!following)}>{following ? 'Following' : 'Follow'}</Button></div></div>
        <p className="mt-5 max-w-2xl text-slate-600">Designing accessible, human-centred interfaces for fintech and productivity products. Mentor, speaker and occasional sketch-noter.</p>
        <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3 text-sm">{[['Projects', '48'], ['Followers', '2.4k'], ['Following', '312']].map(([l, v]) => <div key={l}><dd className="text-xl font-bold">{v}</dd><dt className="text-slate-500">{l}</dt></div>)}</dl>
        <div className="mt-6"><Tabs label="Profile" tabs={[{ value: 'about', label: 'About' }, { value: 'activity', label: 'Activity' }, { value: 'projects', label: 'Projects', count: 48 }]}>{(v) => v === 'about' ? <div className="grid gap-3 sm:grid-cols-2">{[[Mail, 'amelia@acme.io'], [Globe, 'ameliahart.design'], [MapPin, 'Lisbon, Portugal'], [Calendar, 'Joined March 2024']].map(([I, t]) => <p key={t} className="flex items-center gap-2 text-sm text-slate-600"><I size={16} className="text-slate-400" />{t}</p>)}</div> : v === 'activity' ? <p className="text-sm text-slate-600">Published “Design tokens 101” · Commented on “Onboarding v2” · Joined the Design Systems group.</p> : <div className="grid grid-cols-3 gap-3">{[0, 1, 2].map((i) => <div key={i} className="aspect-video overflow-hidden rounded-lg"><Placeholder i={i + 1} icon={ImageIcon} /></div>)}</div>}</Tabs></div>
      </div></Card>
  )
}
export function AccountSettings() {
  const toast = useToast()
  const [p, setP] = useState({ name: 'Amelia Hart', email: 'amelia@acme.io', bio: 'Product designer based in Lisbon.' })
  const [dirty, setDirty] = useState(false)
  const [del, setDel] = useState(false)
  const [photo, setPhoto] = useState(null)
  const fileRef = useRef()
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo) }, [photo])
  const pick = (e) => {
    const f = e.target.files?.[0]; e.target.value = ''; if (!f) return
    if (!['image/jpeg', 'image/png'].includes(f.type)) return toast({ variant: 'error', title: 'Unsupported file', description: 'Please choose a JPG or PNG image.' })
    if (f.size > 2 * 1024 * 1024) return toast({ variant: 'error', title: 'File too large', description: 'Maximum size is 2MB.' })
    setPhoto(URL.createObjectURL(f)); setDirty(true)
  }
  const ch = (k) => (e) => { setP({ ...p, [k]: e.target.value }); setDirty(true) }
  return (
    <div className="grid gap-6 lg:grid-cols-[14rem_1fr]">
      <nav aria-label="Settings" className="flex gap-1 overflow-x-auto lg:flex-col">{[[Users, 'Profile', true], [Shield, 'Security'], [Bell, 'Notifications'], [CreditCard, 'Billing']].map(([I, l, on]) => <A key={l} aria-current={on ? 'page' : undefined} className={cn('flex h-10 shrink-0 items-center gap-2.5 rounded-md px-3 text-sm font-medium', on ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100')}><I size={16} />{l}</A>)}</nav>
      <div className="space-y-6">
        <Card><CardHeader><div><CardTitle>Profile</CardTitle><CardDescription>Update your photo and personal details.</CardDescription></div></CardHeader>
          <CardContent className="space-y-4"><div className="flex items-center gap-4"><Avatar name={p.name} size="xl" src={photo} key={photo} /><div><input ref={fileRef} type="file" accept="image/png,image/jpeg" hidden onChange={pick} /><Button variant="outline" size="sm" leftIcon={Camera} onClick={() => fileRef.current?.click()}>Change photo</Button><p className="mt-1 text-xs text-slate-500">JPG or PNG, max 2MB</p></div></div>
            <div className="grid gap-4 sm:grid-cols-2"><Field label="Full name" required><Input value={p.name} onChange={ch('name')} /></Field><Field label="Email" required><Input type="email" value={p.email} onChange={ch('email')} /></Field></div><Field label="Bio" hint="Brief description for your profile."><Textarea rows={3} maxLength={160} value={p.bio} onChange={ch('bio')} /></Field></CardContent>
          <CardFooter className="justify-end"><Button variant="outline" disabled={!dirty} onClick={() => setDirty(false)}>Cancel</Button><Button disabled={!dirty} onClick={() => { setDirty(false); toast({ variant: 'success', title: 'Profile updated' }) }}>Save changes</Button></CardFooter></Card>
        <Card><CardHeader><div><CardTitle>Notifications</CardTitle><CardDescription>Choose what you want to be notified about.</CardDescription></div></CardHeader><CardContent className="space-y-4"><Switch label="Product updates" description="News about features and improvements." defaultChecked /><Separator /><Switch label="Security alerts" description="Sign-ins from new devices." defaultChecked /><Separator /><Switch label="Marketing emails" description="Tips, offers and events." /></CardContent></Card>
        <Card className="border-red-200"><CardHeader><div><CardTitle className="text-danger-700">Danger zone</CardTitle><CardDescription>Permanently delete your account and all associated data.</CardDescription></div></CardHeader><CardFooter className="border-0"><Button variant="destructive" leftIcon={Trash2} onClick={() => setDel(true)}>Delete account</Button></CardFooter></Card>
      </div>
      <AlertDialog open={del} onClose={() => setDel(false)} destructive title="Delete your account?" description="All of your data will be permanently removed. This cannot be undone." confirmText="Delete account" onConfirm={() => toast({ variant: 'error', title: 'Account deletion requested (demo)' })} />
    </div>
  )
}

/* ───────── Help center ───────── */
export function HelpCenter() {
  const [q, setQ] = useState('')
  const cats = [[Rocket, 'Getting started', 12], [CreditCard, 'Billing & plans', 9], [Shield, 'Security & privacy', 7], [Users, 'Team management', 11], [Settings, 'Integrations', 15], [HelpCircle, 'Troubleshooting', 18]]
  const arts = ['How to reset your password', 'Inviting teammates to a workspace', 'Understanding your invoice', 'Setting up two-factor authentication', 'Exporting your data', 'Connecting Slack and email']
  const res = arts.filter((a) => a.toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <div className="bg-gradient-to-br from-brand-600 to-violet-700 px-4 py-16 text-center text-white"><h2 className="text-3xl font-bold sm:text-4xl">How can we help?</h2><div className="mx-auto mt-6 max-w-xl"><SearchInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for articles…" className="h-12 [&_input]:text-base" /></div><p className="mt-3 text-sm text-white/85">Popular: password reset, billing, invite team</p></div>
      <Band>{q ? <div className="mx-auto max-w-2xl"><p className="mb-4 text-sm text-slate-500" aria-live="polite">{res.length} result{res.length !== 1 && 's'} for “{q}”</p>{res.length ? <ul className="space-y-2">{res.map((a) => <li key={a}><A className="flex items-center gap-3 rounded-lg border border-slate-200 p-4 hover:bg-slate-50"><FileText size={18} className="text-brand-600" /><span className="flex-1 text-sm font-medium">{a}</span><ChevronRight size={16} className="text-slate-400" /></A></li>)}</ul> : <EmptyState icon={Search} title="No articles found" description="Try different keywords or browse categories." action={<Button variant="outline" onClick={() => setQ('')}>Clear search</Button>} />}</div> : <>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{cats.map(([I, t, n]) => <A key={t}><Card interactive className="flex items-center gap-4 p-5"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><I size={22} /></span><div><h3 className="text-sm font-semibold">{t}</h3><p className="text-xs text-slate-500">{n} articles</p></div></Card></A>)}</div>
        <div className="mx-auto mt-14 max-w-3xl"><h3 className="h3 mb-4">Frequently asked</h3><Accordion items={faqs.slice(0, 4)} defaultOpen={[0]} /></div>
        <Card className="mx-auto mt-10 flex max-w-3xl flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center"><div className="flex items-center gap-3"><MessageSquare className="text-brand-600" /><div><p className="font-semibold">Still need help?</p><p className="text-sm text-slate-500">Our team usually replies in under 4 minutes.</p></div></div><Button>Contact support</Button></Card></>}</Band>
    </div>
  )
}

/* ───────── Blog article ───────── */
export function BlogArticle() {
  const [vote, setVote] = useState(null), [saved, setSaved] = useState(false)
  const toast = useToast()
  const share = async () => {
    try { await navigator.clipboard.writeText(window.location.href); toast({ variant: 'success', title: 'Link copied' }) } catch { toast({ variant: 'error', title: 'Could not copy the link' }) }
  }
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Breadcrumb items={[{ label: 'Blog' }, { label: 'Design' }, { label: 'Accessible forms' }]} />
      <Badge variant="brand" className="mt-6">Design</Badge>
      <h1 className="h-display mt-4 !text-3xl sm:!text-4xl">Designing accessible forms that actually convert</h1>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6"><div className="flex items-center gap-3"><Avatar name="Amelia Hart" size="lg" /><div><p className="text-sm font-semibold">Amelia Hart</p><p className="text-xs text-slate-500">Nov 28, 2026 · 6 min read</p></div></div><div className="flex gap-1"><Button variant="ghost" size="icon" aria-label="Save article" aria-pressed={saved} onClick={() => setSaved(!saved)}><Bookmark size={18} className={saved ? 'fill-brand-600 text-brand-600' : ''} /></Button><Button variant="ghost" size="icon" aria-label="Share" onClick={share}><Share2 size={18} /></Button></div></div>
      <div className="my-8 aspect-video overflow-hidden rounded-2xl"><Placeholder i={4} icon={ImageIcon} /></div>
      <div className="space-y-5 text-[17px] leading-8 text-slate-700">
        <p className="text-xl leading-9 text-slate-600">Forms are where intent becomes action — and where many products quietly lose their users.</p>
        <h2 className="h2 !mt-10">Start with clear labels</h2><p>Every input needs a visible, persistent label. Placeholders disappear as soon as people type, so they should only offer examples, never instructions.</p>
        <blockquote className="border-l-4 border-brand-500 bg-brand-50/60 py-3 pl-5 text-lg italic text-slate-800">“A form is a conversation. Ask only what you need, and say why.”</blockquote>
        <h2 className="h2 !mt-10">Make errors recoverable</h2><p>Explain what went wrong and how to fix it, next to the field. Use <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[15px]">aria-describedby</code> so screen readers announce the message too.</p>
        <ul className="list-disc space-y-2 pl-6 marker:text-brand-500"><li>Validate on blur, not on every keystroke.</li><li>Preserve user input after errors.</li><li>Use inline success states sparingly.</li></ul>
      </div>
      <div className="mt-10 flex items-center justify-between rounded-xl bg-slate-50 p-4"><p className="text-sm font-medium" aria-live="polite">{vote ? 'Thanks for your feedback!' : 'Was this article helpful?'}</p><div className="flex gap-2">{[['yes', 'Yes', ThumbsUp], ['no', 'No', ThumbsDown]].map(([k, l, I]) => <Button key={k} variant={vote === k ? 'primary' : 'outline'} size="sm" leftIcon={I} aria-pressed={vote === k} onClick={() => setVote(vote === k ? null : k)}>{l}</Button>)}</div></div>
      <div className="mt-12"><h3 className="h3 mb-5">Keep reading</h3><div className="grid gap-5 sm:grid-cols-2">{posts.slice(1).map((p, i) => <A key={p.t}><Card interactive className="overflow-hidden"><div className="aspect-video"><Placeholder i={i + 1} /></div><div className="p-4"><Badge>{p.c}</Badge><h4 className="mt-2 text-sm font-semibold leading-snug">{p.t}</h4></div></Card></A>)}</div></div>
    </article>
  )
}

/* ───────── Search results ───────── */
const resultsAll = [
  { t: 'Getting started with design tokens', u: 'acme.io/docs/tokens', d: 'Learn how to define, name and distribute design tokens across platforms.', k: 'Docs' },
  { t: 'Accessible form patterns', u: 'acme.io/blog/forms', d: 'Labels, errors and keyboard support for forms that work for everyone.', k: 'Blog' },
  { t: 'Button component', u: 'acme.io/components/button', d: 'Variants, sizes, loading and disabled states with usage guidelines.', k: 'Docs' },
  { t: 'Pricing and plans', u: 'acme.io/pricing', d: 'Compare Starter, Pro and Enterprise plans and find the right fit.', k: 'Page' },
  { t: 'Tokens: colors and typography', u: 'acme.io/docs/tokens/color', d: 'A semantic color system with accessible contrast ratios built in.', k: 'Docs' },
  { t: 'How we ship design system updates', u: 'acme.io/blog/release', d: 'A look at our release process, versioning and changelog automation.', k: 'Blog' },
]
export function SearchResults() {
  const [q, setQ] = useState('tokens'), [type, setType] = useState('All')
  const res = resultsAll.filter((r) => (r.t + r.d).toLowerCase().includes(q.toLowerCase()) && (type === 'All' || r.k === type))
  const hi = (s) => { if (!q) return s; const i = s.toLowerCase().indexOf(q.toLowerCase()); return i < 0 ? s : <>{s.slice(0, i)}<Marker>{s.slice(i, i + q.length)}</Marker>{s.slice(i + q.length)}</> }
  return (
    <Band className="!py-10"><div className="mx-auto max-w-3xl">
      <SearchInput value={q} onChange={(e) => setQ(e.target.value)} className="h-12 [&_input]:text-base" />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><Tabs label="Result type" variant="pills" value={type} onChange={setType} tabs={['All', 'Docs', 'Blog', 'Page'].map((x) => ({ value: x, label: x }))} /><p className="text-sm text-slate-500" aria-live="polite">{res.length} results</p></div>
      {res.length ? <ul className="mt-6 divide-y divide-slate-200">{res.map((r) => <li key={r.t} className="py-5"><p className="flex items-center gap-2 text-xs text-slate-500"><Globe size={12} />{r.u}<Badge>{r.k}</Badge></p><h3 className="mt-1 text-lg font-semibold text-brand-700"><A className="hover:underline">{hi(r.t)}</A></h3><p className="mt-1 text-sm text-slate-600">{hi(r.d)}</p></li>)}</ul>
        : <EmptyState icon={Search} title={`No results for “${q}”`} description="Check the spelling or try a more general search term." action={<Button variant="outline" onClick={() => { setQ(''); setType('All') }}>Reset search</Button>} className="mt-6" />}
    </div></Band>
  )
}

/* ───────── Status / error pages ───────── */
export function StatusPage({ code, icon: Icon, title, description, actions, tone = 'brand', children }) {
  return (
    <div className="flex min-h-[28rem] flex-col items-center justify-center bg-white px-4 py-16 text-center">
      {code && <p className={cn('text-7xl font-extrabold tracking-tight sm:text-8xl', tone === 'danger' ? 'text-danger-600' : 'text-brand-600')}>{code}</p>}
      {Icon && !code && <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-600"><Icon size={32} /></span>}
      <h1 className="h1 mt-4">{title}</h1><p className="lead mt-3 max-w-md">{description}</p>
      {children}<div className="mt-8 flex flex-wrap justify-center gap-3">{actions}</div>
    </div>
  )
}
export const NotFound = () => <StatusPage code="404" title="Page not found" description="Sorry, we couldn't find the page you're looking for. It may have moved or no longer exists." actions={<><Button leftIcon={Home}>Back to home</Button><Button variant="outline" leftIcon={Search}>Search the site</Button></>} />
/** Pass `onBack`, e.g. () => history.back(). */
export function ServerError({ onBack }) {
  const [l, setL] = useState(false)
  return <StatusPage code="500" tone="danger" title="Something went wrong" description="An unexpected error occurred on our end. Our team has been notified — please try again in a moment." actions={<><Button leftIcon={RefreshCw} loading={l} onClick={() => { setL(true); setTimeout(() => setL(false), 1400) }}>Try again</Button><Button variant="outline" leftIcon={ArrowLeft} onClick={onBack}>Go back</Button></>}><p className="mt-4 rounded-md bg-slate-100 px-3 py-1.5 font-mono text-xs text-slate-500">Error ID: 7f3a-91bc-0e22</p></StatusPage>
}
/** Pass `onRetry` to load the data again (it may return a promise). */
export function ErrorPage({ onRetry }) {
  const [l, setL] = useState(false)
  const reload = async () => { setL(true); try { await (onRetry ? onRetry() : new Promise((r) => setTimeout(r, 1400))) } finally { setL(false) } }
  return <StatusPage icon={AlertTriangle} title="We couldn't load this page" description="Check your connection and try again. If the problem continues, contact support." actions={<><Button leftIcon={RefreshCw} loading={l} onClick={reload}>Reload</Button><Button variant="outline">Contact support</Button></>} />
}
export function Maintenance() {
  const [t, setT] = useState(5400), [notify, setNotify] = useState(false)
  useEffect(() => { const i = setInterval(() => setT((x) => (x > 0 ? x - 1 : 0)), 1000); return () => clearInterval(i) }, [])
  const f = (n) => String(n).padStart(2, '0')
  return (
    <StatusPage icon={Wrench} title="We'll be right back" description="We're performing scheduled maintenance to make things better. Thanks for your patience." actions={<Button variant="outline" leftIcon={notify ? Check : Bell} aria-pressed={notify} onClick={() => setNotify(!notify)}>{notify ? "We'll let you know" : "Notify me when it's back"}</Button>}>
      <div className="mt-8 flex gap-3" role="timer" aria-label="Time remaining">{[['Hours', Math.floor(t / 3600)], ['Minutes', Math.floor((t % 3600) / 60)], ['Seconds', t % 60]].map(([l, v]) => <div key={l} className="w-20 rounded-xl bg-slate-100 py-3"><p className="text-3xl font-bold tabular-nums">{f(v)}</p><p className="text-xs text-slate-500">{l}</p></div>)}</div>
      <div className="mt-6"><MarkerDot tone="warning" pulse>Status: maintenance in progress</MarkerDot></div>
    </StatusPage>
  )
}
export function EmptyStatePage() {
  return <StatusPage icon={Inbox} title="No projects yet" description="Projects you create will live here. Start with a template or build from scratch." actions={<><Button leftIcon={Rocket}>Create project</Button><Button variant="outline">Browse templates</Button></>} />
}
