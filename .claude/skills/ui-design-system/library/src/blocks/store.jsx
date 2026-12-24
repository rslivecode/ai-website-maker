import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, ShoppingCart as CartIcon, Heart, User, Menu, Truck, RotateCcw, ShieldCheck, Headphones, Minus, Plus, Trash2, Tag, Check, CreditCard, Lock, ChevronRight, Image as ImageIcon, ZoomIn, ZoomOut, SlidersHorizontal, Shirt, Footprints, Briefcase, Home as HomeIcon, Laptop, Watch, MapPin, Phone, Mail } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { Button, Badge, Card, Placeholder, Separator, Alert, EmptyState, Skeleton } from '../ui/base.jsx'
import { Field, Input, DropSelect, Checkbox, RadioGroup, Slider, SearchInput, InputGroup } from '../ui/forms.jsx'
import { Tabs, A, Breadcrumb, Pagination } from '../ui/nav.jsx'
import { Sheet, useToast } from '../ui/overlays.jsx'
import { Logo, SectionHeader, Band, Stars, ProductCard, useEmailForm } from './common.jsx'
import { CustomerReviews } from './marketing.jsx'
import { products } from '../data/sample.js'
import { money } from '../lib/format.js'

/* ───────── Store header ───────── */
export function StoreHeader({ cartCount = 2, onCart, sticky, categories = ['New', 'Women', 'Men', 'Footwear', 'Home', 'Tech', 'Sale'], className }) {
  const [q, setQ] = useState('')
  const [menu, setMenu] = useState(false)
  return (
    <header className={cn('@container z-30 border-b border-slate-200 bg-white', sticky && 'sticky top-0', className)}>
      <div className="bg-slate-900 py-1.5 text-center text-xs text-slate-200">Free shipping on orders over $75 · 30-day returns</div>
      <div className="container-page flex h-16 items-center gap-4">
        <Button variant="ghost" size="icon" className="@3xl:hidden" aria-label="Open menu" onClick={() => setMenu(true)}><Menu size={20} /></Button>
        <Logo name="Northcoast" />
        <SearchInput className="mx-4 hidden max-w-md flex-1 md:flex" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" />
        <div className="ml-auto flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Account" className="hidden sm:inline-flex"><User size={20} /></Button>
          <Button variant="ghost" size="icon" aria-label="Wishlist" className="hidden sm:inline-flex"><Heart size={20} /></Button>
          <Button variant="ghost" size="icon" aria-label={`Cart, ${cartCount} items`} className="relative" onClick={onCart}><CartIcon size={20} />{cartCount > 0 && <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">{cartCount}</span>}</Button>
        </div>
      </div>
      <nav aria-label="Categories" className="hidden border-t border-slate-100 @3xl:block"><ul className="container-page flex gap-1">{categories.map((c) => <li key={c}><A className={cn('inline-flex h-11 items-center px-3 text-sm font-medium hover:text-brand-700', c === 'Sale' ? 'text-danger-600' : 'text-slate-700')}>{c}</A></li>)}</ul></nav>
      <Sheet open={menu} onClose={() => setMenu(false)} side="left" title="Shop"><SearchInput className="mb-4" placeholder="Search products…" /><ul className="space-y-1">{categories.map((c) => <li key={c}><A className="flex h-11 items-center justify-between rounded-md px-3 text-sm font-medium hover:bg-slate-100">{c}<ChevronRight size={16} className="text-slate-400" /></A></li>)}</ul></Sheet>
    </header>
  )
}

/* ───────── Hero / banner ───────── */
export function StoreHero() {
  return (
    <section className="bg-slate-50"><div className="container-page grid gap-6 py-6 lg:grid-cols-3 lg:py-10">
      <div className="relative min-h-[22rem] overflow-hidden rounded-2xl lg:col-span-2"><Placeholder i={2} className="absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/55 to-transparent" />
        <div className="relative flex h-full flex-col items-start justify-center p-8 text-white sm:p-12"><Badge variant="solid" className="bg-[#ffffff] text-[#0f172a] ring-[#ffffff]">Winter sale</Badge><h1 className="mt-4 max-w-md text-4xl font-bold leading-tight sm:text-5xl">Up to 40% off seasonal essentials</h1><p className="mt-3 max-w-sm text-white/90">Premium basics, built to last. Limited time only.</p><Button size="lg" className="mt-6 bg-[#ffffff] text-[#0f172a] hover:bg-[#f1f5f9] active:bg-[#e2e8f0]">Shop the sale</Button></div></div>
      <div className="grid gap-6">{[['New arrivals', 'Fresh styles for the new season', 4], ['Home & living', 'Calm, considered pieces', 3]].map(([t, d, i]) => <div key={t} className="relative min-h-40 overflow-hidden rounded-2xl"><Placeholder i={i} className="absolute inset-0" /><div className="absolute inset-0 bg-black/30" /><div className="relative flex h-full flex-col justify-end p-5 text-white"><h2 className="text-xl font-semibold">{t}</h2><p className="text-sm text-white/90">{d}</p><A className="mt-2 inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-2">Shop now <ChevronRight size={14} /></A></div></div>)}</div>
    </div></section>
  )
}
export function ServiceStrip() {
  return <Band className="!py-6 border-b border-slate-200"><ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[[Truck, 'Free shipping', 'Orders over $75'], [RotateCcw, 'Easy returns', '30-day window'], [ShieldCheck, 'Secure payment', 'SSL encrypted'], [Headphones, 'Help when you need it', 'Mon–Fri, 9–6']].map(([I, t, d]) => <li key={t} className="flex items-center gap-3"><I size={24} className="shrink-0 text-brand-600" /><div><p className="text-sm font-semibold">{t}</p><p className="text-xs text-slate-500">{d}</p></div></li>)}</ul></Band>
}

/* ───────── Categories ───────── */
export function ProductCategories() {
  const c = [[Shirt, 'Apparel'], [Footprints, 'Footwear'], [Briefcase, 'Bags'], [HomeIcon, 'Home'], [Laptop, 'Tech'], [Watch, 'Accessories']]
  return (
    <Band><SectionHeader title="Shop by category" align="left" action={<A className="text-sm font-semibold text-brand-600 hover:underline">View all</A>} />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">{c.map(([I, t], i) => <A key={t} className="group text-center"><div className="mx-auto aspect-square w-full overflow-hidden rounded-full border-4 border-white shadow-md ring-1 ring-slate-200 transition-transform group-hover:scale-105"><Placeholder i={i} icon={I} /></div><p className="mt-3 text-sm font-semibold group-hover:text-brand-700">{t}</p></A>)}</div></Band>
  )
}
export function FeaturedProducts({ onAdd }) {
  return <Band tone="muted"><SectionHeader title="Featured products" description="Hand-picked by our editors." align="left" action={<Button variant="outline">Shop all</Button>} /><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{products.slice(0, 4).map((p) => <ProductCard key={p.id} p={p} onAdd={onAdd} />)}</div></Band>
}

/* ───────── Filters + grid ───────── */
export function ProductFilters({ value, onChange, onClear }) {
  const f = value
  const set = (k, v) => onChange({ ...f, [k]: v })
  const cats = ['Apparel', 'Footwear', 'Bags', 'Home', 'Tech', 'Accessories']
  return (
    <div className="space-y-6" role="search" aria-label="Product filters">
      <div className="flex items-center justify-between"><h2 className="text-sm font-semibold">Filters</h2><button type="button" className="text-xs font-medium text-brand-600 hover:underline" onClick={onClear}>Clear all</button></div>
      <fieldset><legend className="mb-3 text-sm font-medium">Category</legend><div className="space-y-2.5">{cats.map((c) => <Checkbox key={c} label={c} checked={f.cats.includes(c)} onChange={(v) => set('cats', v ? [...f.cats, c] : f.cats.filter((x) => x !== c))} />)}</div></fieldset>
      <Separator />
      <Slider label="Max price" min={20} max={300} step={10} value={f.price} onChange={(v) => set('price', v)} format={(v) => `$${v}`} />
      <Separator />
      <fieldset><legend className="mb-3 text-sm font-medium">Rating</legend><RadioGroup label="Minimum rating" value={String(f.rating)} onChange={(v) => set('rating', +v)} options={[{ value: '0', label: 'Any rating' }, { value: '4', label: '4 stars & up' }, { value: '4.5', label: '4.5 stars & up' }]} /></fieldset>
      <Separator />
      <Checkbox label="On sale only" checked={f.sale} onChange={(v) => set('sale', v)} />
    </div>
  )
}
const defFilters = { cats: [], price: 300, rating: 0, sale: false }
export function ProductGrid({ withFilters = true, state = 'ready' }) {
  const [f, setF] = useState(defFilters)
  const [sort, setSort] = useState('featured')
  const [page, setPage] = useState(1)
  const [drawer, setDrawer] = useState(false)
  const all = useMemo(() => [...products, ...products.map((p) => ({ ...p, id: p.id + 10, name: p.name + ' II' }))], [])
  const list = useMemo(() => {
    let r = all.filter((p) => (!f.cats.length || f.cats.includes(p.category)) && p.price <= f.price && p.rating >= f.rating && (!f.sale || p.was))
    if (sort === 'low') r = [...r].sort((a, b) => a.price - b.price); if (sort === 'high') r = [...r].sort((a, b) => b.price - a.price); if (sort === 'rating') r = [...r].sort((a, b) => b.rating - a.rating)
    return r
  }, [all, f, sort])
  const per = 6, pages = Math.max(1, Math.ceil(list.length / per))
  const view = list.slice((page - 1) * per, page * per)
  return (
    <Band className="!py-10"><div className="grid gap-8 lg:grid-cols-[15rem_1fr]">
      {withFilters && <aside className="hidden lg:block"><ProductFilters value={f} onChange={(v) => { setF(v); setPage(1) }} onClear={() => setF(defFilters)} /></aside>}
      <div>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="h2">All products</h2><p className="muted" aria-live="polite">{list.length} results</p></div>
          <div className="flex items-center gap-2">{withFilters && <Button variant="outline" className="lg:hidden" leftIcon={SlidersHorizontal} onClick={() => setDrawer(true)}>Filters</Button>}<div className="w-44"><DropSelect aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)} options={[{ value: 'featured', label: 'Featured' }, { value: 'low', label: 'Price: low to high' }, { value: 'high', label: 'Price: high to low' }, { value: 'rating', label: 'Top rated' }]} /></div></div></div>
        {state === 'loading' ? <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <Card key={i}><Skeleton className="aspect-square rounded-none rounded-t-xl" /><div className="space-y-2 p-4"><Skeleton className="h-3 w-1/3" /><Skeleton className="h-4 w-3/4" /><Skeleton className="h-4 w-1/2" /></div></Card>)}</div>
          : view.length === 0 ? <Card className="border-dashed"><EmptyState icon={Search} title="No products match your filters" description="Try removing a filter or widening the price range." action={<Button variant="outline" onClick={() => setF(defFilters)}>Clear filters</Button>} /></Card>
          : <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{view.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div>}
        {view.length > 0 && <div className="mt-8 flex justify-center"><Pagination page={page} pages={pages} onChange={setPage} /></div>}
      </div>
      <Sheet open={drawer} onClose={() => setDrawer(false)} side="left" title="Filters" footer={<Button className="w-full" onClick={() => setDrawer(false)}>Show {list.length} results</Button>}><ProductFilters value={f} onChange={(v) => { setF(v); setPage(1) }} onClear={() => setF(defFilters)} /></Sheet>
    </div></Band>
  )
}

/* ───────── Gallery & details ───────── */
export function ProductGallery() {
  const [i, setI] = useState(0)
  const [z, setZ] = useState(1)
  const [o, setO] = useState({ x: 50, y: 50 })
  const pick = (n) => { setI(n); setZ(1); setO({ x: 50, y: 50 }) }
  const move = (e) => {
    if (z === 1) return
    const r = e.currentTarget.getBoundingClientRect()
    setO({ x: Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)), y: Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100)) })
  }
  const step = (d) => { setZ((v) => Math.min(3, Math.max(1, +(v + d).toFixed(1)))); if (z + d <= 1) setO({ x: 50, y: 50 }) }
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-2xl border border-slate-200" onPointerMove={move} onClick={() => { setZ(z === 1 ? 2 : 1); if (z !== 1) setO({ x: 50, y: 50 }) }} style={{ cursor: z === 1 ? 'zoom-in' : 'zoom-out' }}>
        <AnimatePresence mode="wait"><motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="h-full w-full"><div className="h-full w-full transition-transform duration-200 ease-out" style={{ transform: `scale(${z})`, transformOrigin: `${o.x}% ${o.y}%` }}><Placeholder i={i} icon={ImageIcon} label={`Product image ${i + 1}`} /></div></motion.div></AnimatePresence>
        <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-lg bg-white/90 p-1 shadow-md" onClick={(e) => e.stopPropagation()} role="group" aria-label="Zoom">
          <Button size="icon-sm" variant="ghost" aria-label="Zoom out" disabled={z <= 1} onClick={() => step(-0.5)}><ZoomOut size={16} /></Button>
          <span className="w-10 text-center text-xs font-medium tabular-nums text-slate-600" aria-live="polite">{Math.round(z * 100)}%</span>
          <Button size="icon-sm" variant="ghost" aria-label="Zoom in" disabled={z >= 3} onClick={() => step(0.5)}><ZoomIn size={16} /></Button>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-4 gap-3" role="group" aria-label="Product images">{[0, 1, 2, 3].map((n) => <button key={n} type="button" aria-label={`Show image ${n + 1}`} aria-pressed={i === n} onClick={() => pick(n)} className={cn('aspect-square overflow-hidden rounded-lg border-2 transition-colors', i === n ? 'border-brand-600' : 'border-transparent hover:border-slate-300')}><Placeholder i={n} /></button>)}</div>
    </div>
  )
}
export function ProductDetails({ onAdd }) {
  const [color, setColor] = useState('Slate'), [size, setSize] = useState('M'), [qty, setQty] = useState(1)
  const toast = useToast()
  const p = products[0]
  const colors = { Slate: 'bg-slate-600', Indigo: 'bg-brand-600', Sand: 'bg-amber-200', Rose: 'bg-rose-400' }
  return (
    <Band className="!py-10">
      <Breadcrumb items={[{ label: 'Home' }, { label: 'Footwear' }, { label: p.name }]} />
      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <ProductGallery />
        <div>
          <Badge variant="success" dot>In stock</Badge><h1 className="h1 mt-3">{p.name}</h1>
          <div className="mt-2 flex items-center gap-3"><Stars value={p.rating} count={p.reviews} /><A className="text-sm text-brand-600 hover:underline">Read reviews</A></div>
          <p className="mt-4 text-3xl font-bold">{money(p.price)} <span className="text-lg font-normal text-slate-400 line-through">{money(p.was)}</span> <Badge variant="danger">Save 19%</Badge></p>
          <p className="mt-4 text-slate-600">Lightweight, breathable and made with recycled materials. Designed for everyday comfort whether you're commuting or training.</p>
          <fieldset className="mt-6"><legend className="mb-2 text-sm font-medium">Color: <span className="text-slate-500">{color}</span></legend><div className="flex gap-3">{Object.entries(colors).map(([c, cl]) => <button key={c} type="button" aria-label={c} aria-pressed={color === c} onClick={() => setColor(c)} className={cn('h-9 w-9 rounded-full ring-offset-2 transition-shadow', cl, color === c ? 'ring-2 ring-brand-600' : 'ring-1 ring-slate-200')} />)}</div></fieldset>
          <fieldset className="mt-5"><legend className="mb-2 flex w-full justify-between text-sm font-medium">Size<A className="text-brand-600 hover:underline">Size guide</A></legend><div className="flex flex-wrap gap-2">{['XS', 'S', 'M', 'L', 'XL'].map((s) => <button key={s} type="button" disabled={s === 'XS'} aria-pressed={size === s} onClick={() => setSize(s)} className={cn('h-11 min-w-12 rounded-md border px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:text-slate-300 disabled:line-through', size === s ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-300 hover:bg-slate-50')}>{s}</button>)}</div></fieldset>
          <div className="mt-6 flex flex-wrap gap-3"><Qty value={qty} onChange={setQty} /><Button size="lg" className="flex-1" leftIcon={CartIcon} onClick={() => { onAdd?.({ ...p, qty, color, size }); toast({ variant: 'success', title: 'Added to cart', description: `${qty} × ${p.name} (${color}, ${size})` }) }}>Add to cart</Button><Button size="lg" variant="outline" aria-label="Add to wishlist"><Heart size={18} /></Button></div>
          <ul className="mt-6 space-y-2 text-sm text-slate-600"><li className="flex items-center gap-2"><Truck size={16} className="text-brand-600" />Free delivery in 2–4 business days</li><li className="flex items-center gap-2"><RotateCcw size={16} className="text-brand-600" />Free 30-day returns</li></ul>
        </div>
      </div>
      <Tabs className="mt-10" tabs={[{ value: 'description', label: 'Description' }, { value: 'materials', label: 'Materials & care' }, { value: 'shipping', label: 'Shipping & returns' }]}>
        {(v) => <p className="max-w-3xl text-sm leading-relaxed text-slate-600">{{ description: 'Breathable knit upper, responsive foam midsole and durable rubber outsole.', materials: '60% recycled polyester, 40% rubber. Spot clean with mild soap.', shipping: 'Orders ship within 24 hours. Return unworn items within 30 days.' }[v]}</p>}
      </Tabs>
    </Band>
  )
}
function Qty({ value, onChange, size = 'lg' }) {
  return (
    <div role="group" aria-label="Quantity" className={cn('inline-flex items-center overflow-hidden rounded-md border border-slate-300 bg-white', size === 'lg' ? 'h-11' : 'h-9')}>
      <button type="button" aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(value - 1)} className="flex h-full w-9 items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40"><Minus size={14} /></button>
      <output aria-live="polite" className="w-8 text-center text-sm font-semibold tabular-nums">{value}</output>
      <button type="button" aria-label="Increase quantity" disabled={value >= 10} onClick={() => onChange(value + 1)} className="flex h-full w-9 items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40"><Plus size={14} /></button>
    </div>
  )
}

/* ───────── Cart & order summary ───────── */
export const seedCart = [{ ...products[0], qty: 1, size: 'M', color: 'Slate' }, { ...products[2], qty: 1, size: '—', color: 'Sand' }, { ...products[5], qty: 2, size: 'L', color: 'Indigo' }]
export function OrderSummary({ items, shipping, discount = 0, cta, note }) {
  const sub = items.reduce((a, i) => a + i.price * i.qty, 0)
  const ship = shipping ?? (sub > 75 || sub === 0 ? 0 : 8)
  const tax = (sub - discount) * 0.08
  const total = sub - discount + ship + tax
  const Row = ({ l, v, strong, good }) => <div className={cn('flex justify-between text-sm', strong ? 'text-base font-semibold text-slate-900' : 'text-slate-600')}><dt>{l}</dt><dd className={cn('tabular-nums', good && 'text-success-600')}>{v}</dd></div>
  return (
    <Card className="p-5"><h2 className="h4 mb-4">Order summary</h2>
      <dl className="space-y-2.5"><Row l={`Subtotal (${items.reduce((a, i) => a + i.qty, 0)} items)`} v={money(sub)} />{discount > 0 && <Row l="Discount" v={`−${money(discount)}`} good />}<Row l="Shipping" v={ship ? money(ship) : 'Free'} good={!ship} /><Row l="Estimated tax" v={money(+tax.toFixed(2))} /><Separator className="my-1" /><Row strong l="Total" v={money(+total.toFixed(2))} /></dl>
      {cta}{note && <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500"><Lock size={12} />{note}</p>}
    </Card>
  )
}
export function ShoppingCart({ onCheckout }) {
  const [items, setItems] = useState(seedCart)
  const [promo, setPromo] = useState(''), [applied, setApplied] = useState(0), [perr, setPerr] = useState('')
  const toast = useToast()
  const sub = items.reduce((a, i) => a + i.price * i.qty, 0)
  const apply = () => { if (promo.toUpperCase() === 'SAVE10') { setApplied(+(sub * 0.1).toFixed(2)); setPerr('') } else { setApplied(0); setPerr('Invalid code. Try SAVE10.') } }
  return (
    <Band tone="muted" className="!py-10"><h1 className="h1 mb-6">Shopping cart</h1>
      {items.length === 0 ? <Card><EmptyState icon={CartIcon} title="Your cart is empty" description="Looks like you haven't added anything yet." action={<Button onClick={() => setItems(seedCart)}>Restore sample items</Button>} /></Card> : (
        <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
          <Card className="divide-y divide-slate-100"><AnimatePresence initial={false}>{items.map((it) => (
            <motion.div key={it.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }} className="flex gap-4 p-4 sm:p-5">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg"><Placeholder i={it.id} icon={ImageIcon} /></div>
              <div className="flex min-w-0 flex-1 flex-col"><div className="flex justify-between gap-3"><div className="min-w-0"><h3 className="truncate text-sm font-semibold">{it.name}</h3><p className="text-sm text-slate-500">{it.color} · {it.size}</p></div><p className="font-semibold tabular-nums">{money(it.price * it.qty)}</p></div>
                <div className="mt-auto flex items-center justify-between pt-3"><Qty size="sm" value={it.qty} onChange={(q) => setItems(items.map((x) => (x.id === it.id ? { ...x, qty: q } : x)))} /><button type="button" onClick={() => { setItems(items.filter((x) => x.id !== it.id)); toast({ variant: 'info', title: 'Removed from cart', description: it.name }) }} className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-danger-600"><Trash2 size={14} />Remove</button></div></div>
            </motion.div>))}</AnimatePresence></Card>
          <div className="space-y-4">
            <Card className="p-5"><Field label="Promo code" error={perr} success={applied ? 'SAVE10 applied — 10% off' : undefined}><InputGroup left={<Tag size={16} />} placeholder="Enter code" value={promo} onChange={(e) => setPromo(e.target.value)} rightAddon={<button type="button" className="font-medium text-brand-600" onClick={apply}>Apply</button>} /></Field></Card>
            <OrderSummary items={items} discount={applied} cta={<Button size="lg" className="mt-5 w-full" onClick={onCheckout}>Proceed to checkout</Button>} note="Secure checkout powered by SSL" />
          </div>
        </div>)}
    </Band>
  )
}

/* ───────── Checkout (3 steps) ───────── */
export function Checkout() {
  const [step, setStep] = useState(0)
  const [f, setF] = useState({ email: '', first: '', last: '', addr: '', city: '', zip: '', ship: 'std', card: '', exp: '', cvc: '' })
  const [err, setErr] = useState({})
  const [placed, setPlaced] = useState(false)
  const steps = ['Shipping', 'Payment', 'Review']
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const validate = () => {
    const e = {}
    if (step === 0) { if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Enter a valid email.'; if (!f.first) e.first = 'Required'; if (!f.last) e.last = 'Required'; if (!f.addr) e.addr = 'Address is required.'; if (!f.city) e.city = 'Required'; if (!/^\d{5}$/.test(f.zip)) e.zip = '5-digit ZIP' }
    if (step === 1) { if (f.card.replace(/\s/g, '').length < 16) e.card = 'Enter a 16-digit card number.'; if (!/^\d\d\/\d\d$/.test(f.exp)) e.exp = 'MM/YY'; if (f.cvc.length < 3) e.cvc = '3 digits' }
    setErr(e); return !Object.keys(e).length
  }
  if (placed) return <Band tone="muted"><Card className="mx-auto max-w-lg p-10 text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success-50 text-success-600"><Check size={28} /></span><h1 className="h2 mt-4">Order confirmed!</h1><p className="mt-2 text-slate-600">Thanks, {f.first || 'friend'}. Your order <strong>#NC-20418</strong> is on its way. A receipt was sent to {f.email}.</p><Button className="mt-6" onClick={() => { setPlaced(false); setStep(0) }}>Continue shopping</Button></Card></Band>
  return (
    <Band tone="muted" className="!py-10"><div className="mx-auto max-w-5xl">
      <ol className="mb-8 flex items-center justify-center gap-2 sm:gap-4" aria-label="Checkout progress">{steps.map((s, i) => <li key={s} aria-current={i === step ? 'step' : undefined} className="flex items-center gap-2 sm:gap-4"><span className={cn('flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold', i < step ? 'bg-success-600 text-white' : i === step ? 'bg-brand-600 text-white' : 'bg-slate-200 text-slate-500')}>{i < step ? <Check size={16} /> : i + 1}</span><span className={cn('text-sm font-medium', i === step ? 'text-slate-900' : 'text-slate-500')}>{s}</span>{i < 2 && <span className="h-px w-6 bg-slate-300 sm:w-12" aria-hidden />}</li>)}</ol>
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <Card className="p-5 sm:p-6"><AnimatePresence mode="wait"><motion.div key={step} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.15 }}>
          {step === 0 && <div className="space-y-4"><h2 className="h3">Shipping information</h2><Field label="Email" required error={err.email}><Input type="email" autoComplete="email" value={f.email} onChange={set('email')} /></Field><div className="grid gap-4 sm:grid-cols-2"><Field label="First name" required error={err.first}><Input autoComplete="given-name" value={f.first} onChange={set('first')} /></Field><Field label="Last name" required error={err.last}><Input autoComplete="family-name" value={f.last} onChange={set('last')} /></Field></div><Field label="Address" required error={err.addr}><Input autoComplete="street-address" value={f.addr} onChange={set('addr')} /></Field><div className="grid gap-4 sm:grid-cols-2"><Field label="City" required error={err.city}><Input value={f.city} onChange={set('city')} /></Field><Field label="ZIP code" required error={err.zip}><Input inputMode="numeric" maxLength={5} value={f.zip} onChange={set('zip')} /></Field></div>
            <div><p className="mb-2 text-sm font-medium">Delivery method</p><RadioGroup cards value={f.ship} onChange={(v) => setF({ ...f, ship: v })} options={[{ value: 'std', label: 'Standard — Free', description: '3–5 business days' }, { value: 'exp', label: 'Express — $12', description: '1–2 business days' }]} /></div></div>}
          {step === 1 && <div className="space-y-4"><h2 className="h3">Payment details</h2><Alert variant="info">This is a demo — no real payment is processed. Use any 16 digits.</Alert><Field label="Card number" required error={err.card}><InputGroup left={<CreditCard size={16} />} inputMode="numeric" autoComplete="cc-number" placeholder="4242 4242 4242 4242" maxLength={19} value={f.card} onChange={(e) => setF({ ...f, card: e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim() })} /></Field><div className="grid gap-4 sm:grid-cols-2"><Field label="Expiry" required error={err.exp}><Input placeholder="MM/YY" maxLength={5} autoComplete="cc-exp" value={f.exp} onChange={(e) => setF({ ...f, exp: e.target.value.replace(/[^\d/]/g, '').replace(/^(\d\d)(\d)/, '$1/$2') })} /></Field><Field label="CVC" required error={err.cvc}><Input inputMode="numeric" maxLength={4} autoComplete="cc-csc" value={f.cvc} onChange={(e) => setF({ ...f, cvc: e.target.value.replace(/\D/g, '') })} /></Field></div><Checkbox label="Billing address same as shipping" defaultChecked /></div>}
          {step === 2 && <div className="space-y-4"><h2 className="h3">Review your order</h2><dl className="divide-y divide-slate-100 rounded-lg border border-slate-200 text-sm">{[['Contact', f.email], ['Ship to', `${f.first} ${f.last}, ${f.addr}, ${f.city} ${f.zip}`], ['Delivery', f.ship === 'std' ? 'Standard (3–5 days)' : 'Express (1–2 days)'], ['Payment', `Card ending ${f.card.slice(-4)}`]].map(([k, v], i) => <div key={k} className="flex items-start justify-between gap-4 p-3"><dt className="text-slate-500">{k}</dt><dd className="text-right font-medium">{v}</dd><button type="button" onClick={() => setStep(i < 3 ? (i < 2 ? 0 : 1) : 1)} className="text-brand-600 hover:underline">Edit</button></div>)}</dl><Checkbox defaultChecked label="Email me order updates" /></div>}
        </motion.div></AnimatePresence>
          <div className="mt-6 flex justify-between"><Button variant="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button><Button size="lg" onClick={() => { if (step < 2) { if (validate()) setStep(step + 1) } else { setPlaced(true) } }}>{step < 2 ? 'Continue' : 'Place order'}</Button></div>
        </Card>
        <OrderSummary items={seedCart} shipping={f.ship === 'exp' ? 12 : 0} note="Your information is encrypted" />
      </div></div></Band>
  )
}

export function RelatedProducts() {
  return <Band><SectionHeader title="You may also like" align="left" /><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{products.slice(4, 8).map((p) => <ProductCard key={p.id} p={p} />)}</div></Band>
}
export const StoreReviews = () => <CustomerReviews />

export function StoreFooter() {
  const join = useEmailForm()
  return (
    <footer className="bg-slate-900 text-slate-300"><div className="container-page py-12"><div className="grid gap-10 lg:grid-cols-[1.3fr_2fr_1.3fr]">
      <div><Logo name="Northcoast" light /><p className="mt-4 text-sm opacity-80">Considered essentials for everyday life — designed to last.</p><ul className="mt-5 space-y-2 text-sm opacity-80"><li className="flex items-center gap-2"><MapPin size={14} />12 Harbor Rd, Portland, ME</li><li className="flex items-center gap-2"><Phone size={14} />1-800-555-0199</li><li className="flex items-center gap-2"><Mail size={14} />care@northcoast.shop</li></ul></div>
      <div className="grid grid-cols-3 gap-6">{Object.entries({ Shop: ['New in', 'Women', 'Men', 'Sale'], Help: ['Shipping', 'Returns', 'Size guide', 'Contact'], Company: ['About', 'Careers', 'Sustainability', 'Stores'] }).map(([h, l]) => <nav key={h} aria-label={h}><h3 className="text-sm font-semibold text-white">{h}</h3><ul className="mt-4 space-y-2.5">{l.map((x) => <li key={x}><A className="text-sm opacity-80 hover:underline hover:opacity-100">{x}</A></li>)}</ul></nav>)}</div>
      <div><h3 className="text-sm font-semibold text-white">Join the list</h3><p className="mt-2 text-sm opacity-80">Get 10% off your first order.</p><form {...join.form} className="mt-4 flex gap-2"><Input aria-label="Email" placeholder="Email address" {...join.input} className={cn('bg-slate-800 text-white placeholder:text-slate-500', !join.error && 'border-slate-700')} /><Button type="submit">Subscribe</Button></form>{join.error && <p id={join.errId} role="alert" className="mt-2 text-sm text-[#fca5a5]">{join.error}</p>}{join.done && <p role="status" className="mt-2 text-sm text-[#6ee7b7]">You’re on the list. Check your inbox.</p>}</div>
    </div>
      <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-sm sm:flex-row"><p className="opacity-70">© 2026 Northcoast Goods. All rights reserved.</p><div className="flex items-center gap-2 text-xs opacity-80"><CreditCard size={16} />Visa · Mastercard · Amex · PayPal</div></div></div></footer>
  )
}
