import { useState } from 'react'
import { ShoppingCart, User, CreditCard, PackageCheck, Package, Truck, MapPin, CheckCircle2, FileText, UserPlus, LogIn, Settings, ShieldAlert, Coffee, Soup, Salad, Pizza, IceCream } from 'lucide-react'
import { Stage, Row, Grid, BlockFrame } from '../kit.jsx'
import { Button, Badge, Card } from '../../ui/base.jsx'
import { Field, Textarea } from '../../ui/forms.jsx'
import { Tabs } from '../../ui/nav.jsx'
import { Stepper, Timeline, RatingInput } from '../../ui/flow.jsx'
import { DateRangePicker, TimePicker, TimeRange } from '../../ui/datetime.jsx'
import { RichTextEditor } from '../../ui/editor.jsx'
import { SortableList, KanbanBoard } from '../../ui/dnd.jsx'
import { FullCalendar } from '../../ui/calendar.jsx'
import { Invoice, Receipt } from '../../blocks/documents.jsx'
import { calendarEvents, kanbanColumns, invoiceData, receiptData } from '../../data/sample.js'
import { fmtShort } from '../../lib/date.js'

/* ───── Stepper ───── */
function StepperDemo() {
  const steps = [{ title: 'Cart', description: '3 items', icon: ShoppingCart }, { title: 'Details', description: 'Shipping info', icon: User }, { title: 'Payment', description: 'Card or cash', icon: CreditCard }, { title: 'Confirm', description: 'Review & place', icon: PackageCheck }]
  const [s, setS] = useState(1)
  return (
    <Grid cols="lg:grid-cols-[1.6fr_1fr]">
      <Stage label="Horizontal — click a completed step to go back">
        <Stepper steps={steps} current={s} onStepClick={setS} />
        <div className="mt-6 flex items-center justify-between rounded-lg bg-slate-50 p-4">
          <p className="text-sm text-slate-600" aria-live="polite">Step {s + 1} of {steps.length}: <strong className="text-slate-900">{steps[s].title}</strong></p>
          <Row className="gap-2"><Button variant="outline" size="sm" disabled={s === 0} onClick={() => setS(s - 1)}>Back</Button><Button size="sm" disabled={s === steps.length - 1} onClick={() => setS(s + 1)}>{s === steps.length - 2 ? 'Place order' : 'Next'}</Button></Row>
        </div>
      </Stage>
      <Stage label="Vertical"><Stepper orientation="vertical" current={2} steps={[{ title: 'Application', description: 'Student & guardian details' }, { title: 'Documents', description: 'Upload certificates' }, { title: 'Interview', description: 'Pick a time slot' }, { title: 'Admission', description: 'Fee payment' }]} /></Stage>
    </Grid>
  )
}

/* ───── Timeline ───── */
function TimelineDemo() {
  return (
    <Grid cols="md:grid-cols-2">
      <Stage label="Order tracking">
        <Timeline items={[
          { title: 'Order placed', description: 'We received your order #A-10482.', time: 'Dec 5, 9:12 AM', icon: ShoppingCart, tone: 'success' },
          { title: 'Packed', description: 'Your items were packed at our Springfield warehouse.', time: 'Dec 5, 4:40 PM', icon: Package, tone: 'success' },
          { title: 'Shipped', description: 'Handed to the courier. Tracking: 1Z 999 AA1 0123.', time: 'Dec 6, 8:05 AM', icon: Truck, status: 'current' },
          { title: 'Out for delivery', time: 'Expected Dec 8', icon: MapPin, status: 'pending' },
          { title: 'Delivered', time: 'Expected Dec 8', icon: CheckCircle2, status: 'pending' },
        ]} />
      </Stage>
      <Stage label="Activity log">
        <Timeline items={[
          { title: 'Invoice INV-0142 created', description: 'by Amelia Hart', time: '2 min ago', icon: FileText },
          { title: 'Teammate invited', description: 'priya@brightlabs.co joined as Editor', time: '1 hr ago', icon: UserPlus, tone: 'success' },
          { title: 'Failed sign-in attempt', description: 'From an unrecognised device in Lagos', time: 'Yesterday', icon: ShieldAlert, tone: 'danger' },
          { title: 'Settings updated', description: 'Maintenance mode turned off', time: 'Dec 3', icon: Settings, tone: 'warning' },
          { title: 'Signed in', time: 'Dec 1', icon: LogIn },
        ]} />
      </Stage>
    </Grid>
  )
}

/* ───── Rating ───── */
function RatingDemo() {
  const [r, setR] = useState(0); const [done, setDone] = useState(false)
  const words = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent']
  return (
    <Grid cols="md:grid-cols-2">
      <Stage label="Review form">
        {done ? <div className="py-6 text-center"><CheckCircle2 className="mx-auto text-success-600" size={36} /><p className="mt-2 font-semibold">Thanks for your {r}-star review!</p><Button variant="ghost" size="sm" className="mt-2" onClick={() => { setDone(false); setR(0) }}>Write another</Button></div> : (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); r && setDone(true) }}>
            <div><p className="mb-1.5 text-sm font-medium">Your rating</p><div className="flex items-center gap-3"><RatingInput value={r} onChange={setR} size={30} label="Your rating" /><span className="text-sm text-slate-500" aria-live="polite">{words[r]}</span></div></div>
            <Field label="Your review"><Textarea rows={3} placeholder="What did you like or dislike?" /></Field>
            <Button type="submit" disabled={!r}>Submit review</Button>
          </form>
        )}
      </Stage>
      <Stage label="Variants">
        <div className="space-y-4">
          <div><p className="mb-1 text-xs text-slate-500">Half stars (click left or right half, or use arrow keys)</p><RatingInput allowHalf defaultValue={3.5} showValue label="Half star rating" /></div>
          <div><p className="mb-1 text-xs text-slate-500">Read only</p><RatingInput readOnly defaultValue={4.5} allowHalf size={18} label="Average rating 4.5 out of 5" showValue /></div>
          <div><p className="mb-1 text-xs text-slate-500">10-point scale</p><RatingInput max={10} defaultValue={7} size={18} showValue label="Score" /></div>
        </div>
      </Stage>
    </Grid>
  )
}

/* ───── Date range & time ───── */
function DateTimeDemo() {
  const [range, setRange] = useState({ from: null, to: null }); const [slot, setSlot] = useState('18:30')
  return (
    <Grid cols="md:grid-cols-2">
      <Stage label="Date range picker (with presets)">
        <div className="space-y-3"><DateRangePicker value={range} onChange={setRange} /><p className="text-sm text-slate-600" aria-live="polite">{range.from ? <>Report period: <strong>{fmtShort(range.from)}</strong> → <strong>{fmtShort(range.to)}</strong></> : 'No range selected.'}</p></div>
      </Stage>
      <Stage label="Time pickers">
        <div className="space-y-4">
          <div><p className="mb-1.5 text-sm font-medium">Reservation time</p><TimePicker value={slot} onChange={setSlot} minuteStep={15} /></div>
          <div><p className="mb-1.5 text-sm font-medium">Opening hours</p><TimeRange defaultValue={{ from: '09:00', to: '17:30' }} /></div>
        </div>
      </Stage>
    </Grid>
  )
}

/* ───── Rich text ───── */
const sampleHtml = '<h2>Welcome notice</h2><p>Dear parents, the <b>annual sports day</b> will be held on <i>Friday</i>. Please read the guidelines below:</p><ul><li>Students arrive by 8:00 AM in sports uniform</li><li>Bring a water bottle and a cap</li></ul><blockquote>Participation matters more than winning.</blockquote>'
function EditorDemo() {
  const [html, setHtml] = useState(sampleHtml)
  return (
    <Stage>
      <RichTextEditor value={html} onChange={setHtml} placeholder="Write a notice, blog post or product description…" maxLength={2000} />
      <div className="mt-5"><Tabs tabs={[{ value: 'preview', label: 'Rendered preview' }, { value: 'html', label: 'HTML output' }]}>
        {(v) => v === 'preview' ? <div className="rte-content rounded-lg border border-slate-200 p-4" dangerouslySetInnerHTML={{ __html: html }} /> : <pre className="max-h-56 overflow-auto rounded-lg bg-slate-900 p-4 font-mono text-xs text-slate-200 whitespace-pre-wrap">{html || '(empty)'}</pre>}
      </Tabs></div>
    </Stage>
  )
}

/* ───── Sortable list + Kanban ───── */
const cats = [{ id: 1, label: 'Starters', icon: Salad, n: 8 }, { id: 2, label: 'Soups', icon: Soup, n: 5 }, { id: 3, label: 'Pizza', icon: Pizza, n: 12 }, { id: 4, label: 'Desserts', icon: IceCream, n: 6 }, { id: 5, label: 'Hot drinks', icon: Coffee, n: 9 }]
function SortableDemo() {
  const [items, setItems] = useState(cats)
  return (
    <Grid cols="md:grid-cols-2">
      <Stage label="Menu categories — drag the grip, or focus it and press ↑ ↓">
        <SortableList items={items} onChange={setItems} render={(it) => <div className="flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700"><it.icon size={16} aria-hidden /></span><div><p className="text-sm font-medium">{it.label}</p><p className="text-xs text-slate-500">{it.n} items</p></div></div>} />
      </Stage>
      <Stage label="Resulting order (saved to your API)"><ol className="space-y-1.5 text-sm" aria-live="polite">{items.map((i, n) => <li key={i.id} className="flex items-center gap-3"><Badge variant="neutral">{n + 1}</Badge>{i.label}</li>)}</ol>
        <Button variant="outline" size="sm" className="mt-4" onClick={() => setItems(cats)}>Reset order</Button></Stage>
    </Grid>
  )
}
function KanbanDemo() {
  const [cols, setCols] = useState(kanbanColumns)
  return <Stage tone="muted" className="!p-4"><KanbanBoard columns={cols} onChange={setCols} /><p className="mt-3 text-xs text-slate-500">Drag a card by its grip to another column, or focus a card and press <kbd className="rounded border border-slate-300 px-1">Alt</kbd> + arrow keys. Use “Add card” to create tasks.</p></Stage>
}

/* ───── Calendar ───── */
function CalendarDemo() {
  const [ev, setEv] = useState(calendarEvents)
  return <div className="space-y-2"><FullCalendar events={ev} onChange={setEv} /><p className="text-xs text-slate-500">Click a day or time slot to add an event, click an event to edit or delete it, and drag events between days in Month view.</p></div>
}

/* ───── Invoice / Receipt ───── */
const InvoiceDemo = () => <BlockFrame><div className="bg-slate-50 p-4 sm:p-8"><Invoice data={invoiceData} /></div></BlockFrame>
const ReceiptDemo = () => <BlockFrame><div className="bg-slate-100 p-4 sm:p-8"><Receipt data={receiptData} /></div></BlockFrame>

export const navSections = [
  { id: 'stepper', title: 'Stepper', description: 'Multi-step progress for checkout, admission and onboarding — horizontal or vertical, with clickable completed steps.', keywords: 'wizard steps progress checkout', render: StepperDemo },
]
export const componentSections = [
  { id: 'timeline', title: 'Timeline', description: 'Vertical timeline for order tracking, audit logs and history.', keywords: 'activity log history tracking status', render: TimelineDemo },
]
export const formSections = [
  { id: 'rating', title: 'Rating Input', description: 'Star rating with hover preview, half stars and keyboard control.', keywords: 'stars review feedback', render: RatingDemo },
  { id: 'date-range', title: 'Date Range & Time Picker', description: 'Range selection with presets, plus 12-hour time and time-range inputs.', keywords: 'calendar booking period filter schedule', render: DateTimeDemo },
  { id: 'rich-text', title: 'Rich Text Editor', description: 'WYSIWYG editor with headings, lists, quotes, code, links and a live HTML preview.', keywords: 'wysiwyg cms blog notice description editor', render: EditorDemo },
]
export const advancedSections = [
  { id: 'adv-sortable', title: 'Advanced: Drag & drop list', description: 'Reorder items with mouse, touch or keyboard — useful for menus, categories and checklists.', keywords: 'dnd sort reorder drag', render: SortableDemo },
  { id: 'adv-kanban', title: 'Advanced: Kanban board', description: 'Drag cards across columns; add and delete tasks; fully keyboard accessible.', keywords: 'dnd tasks trello board status', render: KanbanDemo },
  { id: 'adv-calendar', title: 'Advanced: Full calendar', description: 'Month, week and day views with event creation, editing and drag-to-reschedule.', keywords: 'schedule events appointment timetable routine', render: CalendarDemo },
]
export const documentSections = [
  { id: 'invoice', title: 'Invoice', description: 'Print-ready invoice with line items, tax, discount, status and actions.', keywords: 'bill billing pdf print fee', render: InvoiceDemo },
  { id: 'receipt', title: 'POS Receipt', description: 'Thermal-style receipt with barcode and change calculation.', keywords: 'pos print order sale bill thermal', render: ReceiptDemo },
]
