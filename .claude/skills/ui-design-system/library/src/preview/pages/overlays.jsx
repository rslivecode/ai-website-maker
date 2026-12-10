import { useState } from 'react'
import { Stage, Row, Grid } from '../kit.jsx'
import { Button, Badge, Avatar, Alert, Placeholder } from '../../ui/base.jsx'
import { Field, Input, Select, Textarea, Switch } from '../../ui/forms.jsx'
import { Dialog, AlertDialog, Sheet, Drawer, Popover, HoverCard, Collapsible, Accordion, Carousel, ScrollArea, useToast } from '../../ui/overlays.jsx'
import { MapPin, Calendar, Link2, Sliders, Trash2, ChevronsUpDown, Star, Image as ImageIcon } from 'lucide-react'

function DialogDemo() {
  const [a, setA] = useState(false), [b, setB] = useState(false), [loading, setL] = useState(false)
  const toast = useToast()
  return (
    <Row>
      <Button onClick={() => setA(true)}>Edit profile</Button>
      <Button variant="destructive" leftIcon={Trash2} onClick={() => setB(true)}>Delete project</Button>
      <Dialog open={a} onClose={() => setA(false)} title="Edit profile" description="Make changes to your profile. Click save when you're done." footer={<><Button variant="outline" onClick={() => setA(false)}>Cancel</Button><Button loading={loading} onClick={() => { setL(true); setTimeout(() => { setL(false); setA(false); toast({ variant: 'success', title: 'Profile saved' }) }, 1000) }}>Save changes</Button></>}>
        <div className="space-y-4 pb-2"><Field label="Name"><Input defaultValue="Amelia Hart" /></Field><Field label="Username"><Input defaultValue="@amelia" /></Field><Field label="Bio"><Textarea rows={3} defaultValue="Product designer based in Lisbon." /></Field></div>
      </Dialog>
      <AlertDialog open={b} onClose={() => setB(false)} destructive title="Delete this project?" description="This permanently removes the project and all of its data. This action cannot be undone." confirmText="Delete project" onConfirm={() => toast({ variant: 'error', title: 'Project deleted' })} />
    </Row>
  )
}
function SheetDemo() {
  const [side, setSide] = useState(null)
  const [drawer, setDrawer] = useState(false)
  return (
    <Row>
      {['right', 'left', 'top', 'bottom'].map((s) => <Button key={s} variant="outline" className="capitalize" onClick={() => setSide(s)}>Sheet · {s}</Button>)}
      <Button onClick={() => setDrawer(true)}>Open drawer</Button>
      <Sheet open={!!side} side={side || 'right'} onClose={() => setSide(null)} title="Filters" description="Refine the results list." footer={<><Button variant="outline" onClick={() => setSide(null)}>Reset</Button><Button onClick={() => setSide(null)}>Apply</Button></>}>
        <div className="space-y-4"><Field label="Category"><Select options={['Design', 'Engineering', 'Marketing'].map((x) => ({ value: x, label: x }))} /></Field><Switch label="In stock only" defaultChecked /><Switch label="On sale" /></div>
      </Sheet>
      <Drawer open={drawer} onClose={() => setDrawer(false)} title="Move goal" description="Set your daily activity goal. Drag the handle down to dismiss." footer={<><Button onClick={() => setDrawer(false)}>Submit</Button><Button variant="outline" onClick={() => setDrawer(false)}>Cancel</Button></>}>
        <div className="flex items-center justify-center gap-6 py-6"><Button variant="outline" size="icon" aria-label="Decrease">−</Button><div className="text-center"><p className="text-5xl font-bold tabular-nums">350</p><p className="muted uppercase">Calories / day</p></div><Button variant="outline" size="icon" aria-label="Increase">+</Button></div>
      </Drawer>
    </Row>
  )
}
function ToastDemo() {
  const toast = useToast()
  return (
    <Row>
      <Button variant="outline" onClick={() => toast({ variant: 'success', title: 'Payment received', description: 'Invoice #3041 was paid in full.' })}>Success</Button>
      <Button variant="outline" onClick={() => toast({ variant: 'error', title: 'Upload failed', description: 'File exceeds the 5MB limit.' })}>Error</Button>
      <Button variant="outline" onClick={() => toast({ variant: 'warning', title: 'Storage almost full', description: 'You have used 92% of your plan.' })}>Warning</Button>
      <Button variant="outline" onClick={() => toast({ variant: 'info', title: 'Message archived', action: { label: 'Undo' } })}>With action</Button>
    </Row>
  )
}
function AlertDemo() {
  const [show, setShow] = useState(true)
  return (
    <div className="space-y-3">
      <Alert variant="info" title="Scheduled maintenance">Our systems will be unavailable Saturday 02:00–03:00 UTC.</Alert>
      <Alert variant="success" title="Payment successful">Your subscription has been renewed.</Alert>
      <Alert variant="warning" title="Your trial ends in 3 days" action={<Button size="sm" variant="outline">Upgrade now</Button>}>Add a payment method to keep access.</Alert>
      <Alert variant="error" title="Unable to save changes">Check your connection and try again.</Alert>
      {show ? <Alert variant="info" onClose={() => setShow(false)}>Dismissible alert — click × to close.</Alert> : <Button variant="outline" size="sm" onClick={() => setShow(true)}>Show dismissible alert</Button>}
    </div>
  )
}
const faq = [
  { title: 'Is it accessible?', content: 'Yes. It follows the WAI-ARIA accordion pattern with arrow-key navigation between headers.' },
  { title: 'Can I open multiple items?', content: 'Use type="multiple" to allow more than one panel open at a time.' },
  { title: 'Is it animated?', content: 'Panels animate with Framer Motion and respect prefers-reduced-motion.' },
]

export const sections = [
  { id: 'dialog', title: 'Dialog & Alert Dialog', description: 'Modal dialogs trap focus, close on Esc and restore focus. Alert dialogs require an explicit choice.', keywords: 'modal popup confirm', render: () => <Stage><DialogDemo /></Stage> },
  { id: 'sheet', title: 'Sheet & Drawer', description: 'Edge-anchored panels; the drawer supports drag-to-dismiss on mobile.', keywords: 'side panel slide bottom sheet', render: () => <Stage><SheetDemo /></Stage> },
  {
    id: 'popover', title: 'Popover & Hover Card', description: 'Non-modal floating content, triggered by click or hover/focus.', keywords: 'floating tooltip card',
    render: () => (
      <Stage className="min-h-[20rem]"><Row className="items-start gap-8">
        <Popover label="Dimensions" trigger={<Button variant="outline" leftIcon={Sliders}>Dimensions</Button>} className="w-72">
          <div className="space-y-3"><p className="h4">Dimensions</p><Field label="Width"><Input defaultValue="100%" /></Field><Field label="Height"><Input defaultValue="25px" /></Field></div>
        </Popover>
        <HoverCard trigger={<a href="#!" onClick={(e) => e.preventDefault()} className="text-sm font-medium text-brand-600 underline underline-offset-2">@amelia_hart</a>}>
          <div className="flex gap-3"><Avatar name="Amelia Hart" size="lg" /><div><p className="font-semibold">Amelia Hart</p><p className="text-sm text-slate-500">Product designer building accessible UI systems.</p><p className="mt-2 flex items-center gap-1 text-xs text-slate-500"><MapPin size={12} />Lisbon · <Calendar size={12} />Joined 2024</p></div></div>
        </HoverCard>
      </Row></Stage>
    ),
  },
  {
    id: 'collapsible', title: 'Collapsible & Accordion', description: 'Progressive disclosure for secondary content and FAQs.', keywords: 'expand collapse faq',
    render: () => (
      <Grid cols="md:grid-cols-2">
        <Stage label="Collapsible"><Collapsible trigger={<span className="flex items-center gap-2 text-sm font-semibold"><Star size={16} className="text-amber-500" />3 starred repositories</span>}><div className="mt-3 space-y-2">{['ui-library', 'design-tokens', 'icons'].map((r) => <p key={r} className="rounded-md border border-slate-200 px-3 py-2 font-mono text-sm">{r}</p>)}</div></Collapsible></Stage>
        <div className="space-y-4"><Accordion items={faq} defaultOpen={[0]} /><Accordion type="multiple" items={faq} flush /></div>
      </Grid>
    ),
  },
  {
    id: 'carousel', title: 'Carousel', description: 'Swipe, drag, use arrow keys or the dots. Auto-play pauses on hover.', keywords: 'slider slideshow',
    render: () => <Carousel autoPlay label="Featured" slides={[0, 1, 2, 3].map((i) => <div key={i} className="relative h-full w-full"><Placeholder i={i} icon={ImageIcon} /><div className="absolute inset-0 flex flex-col items-start justify-end bg-gradient-to-t from-black/50 to-transparent p-6 text-white"><Badge variant="solid">Featured</Badge><h3 className="mt-2 text-xl font-semibold sm:text-2xl">{['Summer collection', 'Design systems 101', 'New arrivals', 'Spring launch'][i]}</h3></div></div>)} />,
  },
  { id: 'toast', title: 'Toast', description: 'Transient, non-blocking notifications announced to screen readers (aria-live).', keywords: 'notification snackbar', render: () => <Stage><ToastDemo /></Stage> },
  { id: 'alert', title: 'Alert', description: 'Inline messages in four semantic tones.', keywords: 'banner message callout', render: () => <Stage><AlertDemo /></Stage> },
  {
    id: 'scroll-area', title: 'Scroll Area', description: 'Keyboard-focusable scroll regions with slim scrollbars.', keywords: 'overflow list',
    render: () => (
      <Grid cols="md:grid-cols-2">
        <Stage label="Vertical" pad={false}><ScrollArea className="h-56 p-4"><p className="mb-2 text-sm font-semibold">Release notes</p>{Array.from({ length: 20 }, (_, i) => <p key={i} className="border-b border-slate-100 py-2 text-sm text-slate-600">v2.{20 - i}.0 — Performance improvements and bug fixes.</p>)}</ScrollArea></Stage>
        <Stage label="Horizontal"><ScrollArea orientation="horizontal"><div className="flex gap-3 pb-3">{Array.from({ length: 10 }, (_, i) => <div key={i} className="h-32 w-40 shrink-0 overflow-hidden rounded-lg"><Placeholder i={i} /></div>)}</div></ScrollArea></Stage>
      </Grid>
    ),
  },
]
