import { useState, useId } from 'react'
import { Layers, Star, Heart, ShoppingCart, Image as ImageIcon } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { Button, Badge, Placeholder, Card } from '../ui/base.jsx'
import { A } from '../ui/nav.jsx'
import { money } from '../lib/format.js'
import { useToast } from '../ui/overlays.jsx'

/** One-field email form with the library's own error text instead of the browser's validation bubble. Spread `form` on <form> and `input` on Input; show `error` (id `errId`) and `done`. */
export function useEmailForm(onValid) {
  const [email, setEmail] = useState(''); const [st, setSt] = useState('idle'); const errId = useId()
  const bad = st === 'error'
  return {
    form: { noValidate: true, onSubmit: (e) => { e.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(email)) return setSt('error'); setSt('done'); onValid?.(email) } },
    input: { type: 'email', autoComplete: 'email', value: email, onChange: (e) => { setEmail(e.target.value); setSt('idle') }, invalid: bad, 'aria-invalid': bad || undefined, 'aria-describedby': bad ? errId : undefined },
    error: bad ? 'Please enter a valid email address.' : null, errId, done: st === 'done',
  }
}

/** Status text → Badge colour (Active, Pending, Suspended, Delivered, Shipped, Processing, Cancelled; anything else is neutral). */
export const statusBadge = (s) => <Badge variant={{ Active: 'success', Pending: 'warning', Suspended: 'danger', Delivered: 'success', Shipped: 'brand', Processing: 'warning', Cancelled: 'danger' }[s] || 'neutral'} dot>{s}</Badge>

export const Logo = ({ name = 'Acme', className, light }) => (
  <A className={cn('inline-flex items-center gap-2 text-lg font-bold', light ? 'text-white' : 'text-slate-900', className)} aria-label={`${name} home`}>
    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white"><Layers size={18} aria-hidden /></span>{name}
  </A>
)

export function SectionHeader({ eyebrow, title, description, align = 'center', className, action }) {
  return (
    <div className={cn('mb-10 flex flex-wrap items-end justify-between gap-4', align === 'center' && 'flex-col items-center text-center', className)}>
      <div className={cn('max-w-2xl', align === 'center' && 'mx-auto')}>
        {eyebrow && <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-brand-600 in-[.bg-slate-900]:text-brand-200 in-[.bg-slate-950]:text-brand-200">{eyebrow}</p>}
        <h2 className="h1">{title}</h2>
        {description && <p className="lead mt-3">{description}</p>}
      </div>
      {action}
    </div>
  )
}

/** Marketing page section wrapper. */
export const Band = ({ children, className, tone = 'white', id }) => (
  <section id={id} className={cn('py-16 sm:py-20', tone === 'muted' ? 'bg-slate-50' : tone === 'dark' ? 'bg-slate-900 text-white' : tone === 'brand' ? 'bg-brand-600 text-white' : 'bg-white', className)}>
    <div className="container-page">{children}</div>
  </section>
)

export function Stars({ value, size = 14, count }) {
  return (
    <span className="inline-flex items-center gap-1" role="img" aria-label={`Rated ${value} out of 5`}>
      <span className="flex">{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={size} className={i <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'} aria-hidden />)}</span>
      {count !== undefined && <span className="text-xs text-slate-500">{value.toFixed(1)} ({count})</span>}
    </span>
  )
}

export function ProductCard({ p, i = 0, onAdd }) {
  const [fav, setFav] = useState(false)
  const toast = useToast()
  return (
    <Card interactive className="group flex h-full flex-col overflow-hidden">
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        <div className="h-full w-full transition-transform duration-300 group-hover:scale-105"><Placeholder i={p.id + i} icon={ImageIcon} /></div>
        {p.badge && <Badge variant={p.badge === 'Sale' ? 'danger' : p.badge === 'New' ? 'brand' : 'solid'} className={cn('absolute left-3 top-3', p.badge !== 'Best seller' && 'bg-white/95')}>{p.badge}</Badge>}
        <button type="button" aria-label={`Save ${p.name} to wishlist`} aria-pressed={fav} onClick={() => setFav(!fav)} className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-sm hover:bg-white"><Heart size={16} className={fav ? 'fill-rose-500 text-rose-500' : 'text-slate-600'} /></button>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs text-slate-500">{p.category}</p>
        <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold text-slate-900"><A className="hover:text-brand-700">{p.name}</A></h3>
        <div className="mb-3 mt-1"><Stars value={p.rating} count={p.reviews} /></div>
        <div className="mt-auto flex items-center justify-between gap-2">
          <p className="font-semibold text-slate-900">{money(p.price)}{p.was && <span className="ml-2 text-sm font-normal text-slate-400 line-through">{money(p.was)}</span>}</p>
          <Button size="sm" variant="outline" leftIcon={ShoppingCart} onClick={() => { onAdd?.(p); toast({ variant: 'success', title: 'Added to cart', description: p.name }) }} aria-label={`Add ${p.name} to cart`}>Add</Button>
        </div>
      </div>
    </Card>
  )
}
