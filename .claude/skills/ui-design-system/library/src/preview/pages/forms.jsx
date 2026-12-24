import { useState } from 'react'
import { Stage, Row, Grid, demoUpload } from '../kit.jsx'
import { Button } from '../../ui/base.jsx'
import { Label, Field, Input, Textarea, InputGroup, Checkbox, RadioGroup, Switch, Toggle, ToggleGroup, Slider, DropSelect, Select, Combobox, Calendar, DatePicker, InputOTP, FileUpload, Questionnaire, QuantityStepper, ChipGroup, fmtDate } from '../../ui/forms.jsx'
import { useToast } from '../../ui/overlays.jsx'
import { Search, Eye, EyeOff, DollarSign, Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, Bell, Star } from 'lucide-react'
const countries = ['United States', 'Canada', 'United Kingdom', 'Germany', 'France', 'India', 'Japan', 'Brazil', 'Australia', 'Singapore', 'Sweden', 'Mexico'].map((c) => ({ value: c.toLowerCase().replace(/ /g, '-'), label: c }))
const frameworks = ['React', 'Vue', 'Svelte', 'Angular', 'Solid', 'Preact', 'Astro', 'Next.js'].map((l) => ({ value: l.toLowerCase(), label: l }))

function InputDemo() {
  const [email, setEmail] = useState('hello@')
  const [show, setShow] = useState(false)
  const bad = email && !/^\S+@\S+\.\S+$/.test(email)
  return (
    <Grid cols="md:grid-cols-2">
      <Stage label="Field with validation"><div className="space-y-4">
        <Field label="Email address" required hint="We'll never share your email." error={bad ? 'Enter a valid email address.' : undefined} success={!bad && email ? 'Looks good!' : undefined}><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" /></Field>
        <Field label="Full name" hint="As it appears on your ID."><Input placeholder="Amelia Hart" /></Field>
        <Field label="Disabled field"><Input disabled value="Cannot edit" onChange={() => {}} /></Field>
      </div></Stage>
      <Stage label="Input group"><div className="space-y-4">
        <Field label="Search"><InputGroup left={<Search size={16} />} placeholder="Search anything…" /></Field>
        <Field label="Amount"><InputGroup left={<DollarSign size={16} />} rightAddon="USD" placeholder="0.00" inputMode="decimal" /></Field>
        <Field label="Website"><InputGroup leftAddon="https://" placeholder="example.com" /></Field>
        <Field label="Password"><InputGroup type={show ? 'text' : 'password'} autoComplete="off" defaultValue="secret-pass" right={<button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)} className="rounded p-1 hover:text-slate-700">{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>} /></Field>
      </div></Stage>
    </Grid>
  )
}
function TextareaDemo() {
  const [t, setT] = useState('Tell us about your project…')
  return <Stage><div className="max-w-xl space-y-4"><Field label="Message" required hint="Max 200 characters"><Textarea value={t} onChange={(e) => setT(e.target.value)} maxLength={200} /></Field><Field label="With error" error="This field is required."><Textarea rows={2} /></Field></div></Stage>
}
function ChoiceDemo() {
  const [plan, setPlan] = useState('pro')
  const [all, setAll] = useState([true, false, false])
  const allOn = all.every(Boolean), some = all.some(Boolean)
  return (
    <Grid cols="md:grid-cols-3">
      <Stage label="Checkbox"><div className="space-y-4">
        <Checkbox label="Select all" checked={allOn} indeterminate={some && !allOn} onChange={(v) => setAll([v, v, v])} />
        <div className="ml-4 space-y-3 border-l border-slate-200 pl-4">{['Email updates', 'SMS alerts', 'Push notifications'].map((l, i) => <Checkbox key={l} label={l} checked={all[i]} onChange={(v) => setAll(all.map((x, j) => (j === i ? v : x)))} />)}</div>
        <Checkbox label="Disabled" disabled /><Checkbox label="Disabled checked" disabled defaultChecked />
        <Checkbox label="Accept terms" description="You agree to our Terms of Service and Privacy Policy." defaultChecked />
      </div></Stage>
      <Stage label="Radio group"><div className="space-y-5">
        <RadioGroup label="Plan" value={plan} onChange={setPlan} options={[{ value: 'free', label: 'Free', description: 'For personal projects' }, { value: 'pro', label: 'Pro', description: 'For growing teams' }, { value: 'ent', label: 'Enterprise', disabled: true, description: 'Contact sales' }]} />
        <RadioGroup label="Layout" orientation="horizontal" options={[{ value: 'a', label: 'Grid' }, { value: 'b', label: 'List' }, { value: 'c', label: 'Table' }]} />
      </div></Stage>
      <Stage label="Radio cards"><RadioGroup label="Billing period" cards defaultValue="monthly" options={[{ value: 'monthly', label: 'Monthly', description: '$29 / month' }, { value: 'yearly', label: 'Yearly', description: '$290 / year — save 17%' }]} /></Stage>
    </Grid>
  )
}
function SwitchToggleDemo() {
  const [bold, setBold] = useState(['bold']); const [qty, setQty] = useState(2); const [chip, setChip] = useState('All')
  return (
    <Grid cols="md:grid-cols-2">
      <Stage label="Switch"><div className="max-w-sm space-y-4"><Switch label="Email notifications" description="Receive weekly digests." defaultChecked /><Switch label="Marketing emails" /><Switch label="Disabled" disabled /><Switch label="Disabled on" disabled defaultChecked /></div></Stage>
      <Stage label="Toggle & Toggle group"><div className="flex flex-col items-start gap-4">
        <Row><Toggle icon={Bell} label="Notifications">Notify</Toggle><Toggle variant="outline" icon={Star} defaultPressed>Starred</Toggle><Toggle disabled>Disabled</Toggle></Row>
        <ToggleGroup label="Text style" type="multiple" value={bold} onChange={setBold} items={[{ value: 'bold', icon: Bold, label: 'Bold' }, { value: 'italic', icon: Italic, label: 'Italic' }, { value: 'underline', icon: Underline, label: 'Underline' }]} />
        <ToggleGroup label="Alignment" defaultValue="left" items={[{ value: 'left', icon: AlignLeft, label: 'Align left' }, { value: 'center', icon: AlignCenter, label: 'Align center' }, { value: 'right', icon: AlignRight, label: 'Align right' }]} />
        <ToggleGroup label="Billing" defaultValue="m" items={[{ value: 'm', text: 'Monthly', label: 'Monthly' }, { value: 'y', text: 'Yearly', label: 'Yearly' }]} />
      </div></Stage>
      <Stage label="Choice chips"><ChipGroup items={['All', 'Starters', 'Mains', 'Desserts', 'Drinks']} value={chip} onChange={setChip} /></Stage>
      <Stage label="Quantity stepper"><Row><QuantityStepper size="sm" value={qty} onChange={setQty} /><QuantityStepper value={qty} onChange={setQty} /><QuantityStepper size="lg" value={qty} onChange={setQty} /></Row></Stage>
    </Grid>
  )
}
function SelectDemo() {
  const [multi, setMulti] = useState(['react', 'svelte'])
  return (
    <Grid cols="md:grid-cols-3">
      <Stage label="Simple select"><div className="space-y-4"><Field label="Country"><DropSelect placeholder="Choose country…" options={countries} /></Field><Field label="Disabled"><DropSelect disabled defaultValue="One" options={['One']} /></Field></div></Stage>
      <Stage label="Custom select"><div className="space-y-4"><Field label="Country" hint="Use ↑ ↓ Enter to choose."><Select options={countries} placeholder="Choose country…" /></Field><Field label="Role" error="Select a role"><Select options={[{ value: 'a', label: 'Admin' }, { value: 'e', label: 'Editor', hint: '2 seats' }, { value: 'v', label: 'Viewer', disabled: true }]} /></Field></div></Stage>
      <Stage label="Combobox"><div className="space-y-4"><Field label="Framework (searchable)"><Combobox options={frameworks} placeholder="Search frameworks…" /></Field><Field label="Multi-select"><Combobox multi options={frameworks} value={multi} onChange={setMulti} placeholder="Add…" /></Field></div></Stage>
    </Grid>
  )
}
function CalendarDemo() {
  const [d, setD] = useState(new Date())
  return (
    <Grid cols="md:grid-cols-2">
      <Stage label="Calendar"><div className="flex flex-wrap items-start gap-6"><Calendar value={d} onChange={setD} /><div className="text-sm"><p className="muted">Selected</p><p className="font-semibold">{fmtDate(d)}</p><p className="mt-3 text-xs text-slate-500">Arrow keys move focus, Enter selects.</p></div></div></Stage>
      <Stage label="Date picker"><div className="space-y-4"><Field label="Start date" hint="Opens a calendar popover."><DatePicker /></Field><Field label="Disabled"><DatePicker disabled /></Field></div></Stage>
    </Grid>
  )
}
function OTPDemo() {
  const [v, setV] = useState('')
  const [st, setSt] = useState('idle')
  const verify = (c) => setSt(c === '123456' ? 'ok' : 'bad')
  return (
    <Stage><div className="max-w-md space-y-3">
      <Label>Verification code</Label>
      <InputOTP value={v} onChange={(x) => { setV(x); setSt('idle') }} onComplete={verify} invalid={st === 'bad'} />
      {st === 'bad' && <p role="alert" className="text-sm text-danger-600">Incorrect code. Try 123456.</p>}
      {st === 'ok' && <p className="text-sm text-success-600">Code verified ✓</p>}
      {st === 'idle' && <p className="text-sm text-slate-500">Enter the 6-digit code (hint: 123456). Paste is supported.</p>}
    </div></Stage>
  )
}
function QuestionnaireDemo() {
  return (
    <Stage><div className="mx-auto max-w-lg"><Questionnaire questions={[
      { id: 'use', text: 'What will you mainly use the product for?', type: 'choice', options: ['Personal projects', 'Team collaboration', 'Client work', 'Learning'], required: true },
      { id: 'rate', text: 'How easy was it to get started?', type: 'rating', required: true },
      { id: 'fb', text: 'Anything we could improve?', type: 'text' },
    ]} /></div></Stage>
  )
}
function FormSubmit() {
  const toast = useToast()
  const [v, setV] = useState({ name: '', email: '', topic: '', agree: false })
  const [errs, setErrs] = useState({})
  const [loading, setLoading] = useState(false)
  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (!v.name.trim()) er.name = 'Name is required.'
    if (!/^\S+@\S+\.\S+$/.test(v.email)) er.email = 'Enter a valid email.'
    if (!v.topic) er.topic = 'Choose a topic.'
    if (!v.agree) er.agree = 'You must accept the terms.'
    setErrs(er)
    if (Object.keys(er).length) return
    setLoading(true); setTimeout(() => { setLoading(false); toast({ variant: 'success', title: 'Form submitted', description: `Thanks, ${v.name}!` }) }, 1200)
  }
  return (
    <Stage><form onSubmit={submit} noValidate className="mx-auto max-w-md space-y-4">
      <Field label="Name" required error={errs.name}><Input value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field>
      <Field label="Email" required error={errs.email}><Input type="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} /></Field>
      <Field label="Topic" required error={errs.topic}><DropSelect placeholder="Select…" options={['Sales', 'Support', 'Partnerships']} value={v.topic} onChange={(e) => setV({ ...v, topic: e.target.value })} /></Field>
      <div><Checkbox label="I agree to the terms" checked={v.agree} onChange={(a) => setV({ ...v, agree: a })} />{errs.agree && <p role="alert" className="mt-1.5 text-sm text-danger-600">{errs.agree}</p>}</div>
      <Button type="submit" loading={loading} className="w-full">Submit form</Button>
    </form></Stage>
  )
}

export const sections = [
  { id: 'input', title: 'Input & Input Group', description: 'Text inputs with labels, hints, success/error feedback, addons and icons.', keywords: 'text field validation', render: InputDemo },
  { id: 'textarea', title: 'Textarea', description: 'Multi-line text with live character counter.', keywords: 'multiline', render: TextareaDemo },
  { id: 'label-field', title: 'Label & Field', description: 'Field wires label, helper text and error to the control via aria-describedby; the required marker is decorative.', keywords: 'required aria validation', render: FormSubmit },
  { id: 'choice', title: 'Checkbox & Radio Group', description: 'Checkbox supports indeterminate state; radios use roving tabindex with arrow-key navigation.', keywords: 'check radio option', render: ChoiceDemo },
  { id: 'switch-toggle', title: 'Switch, Toggle & Toggle Group', description: 'Binary settings and pressed-state buttons.', keywords: 'on off bold italic', render: SwitchToggleDemo },
  {
    id: 'slider', title: 'Slider', description: 'Styled range slider, fully keyboard accessible.', keywords: 'range volume',
    render: () => <Stage><div className="grid max-w-2xl gap-8 sm:grid-cols-2"><Slider label="Volume" defaultValue={65} format={(v) => `${v}%`} /><Slider label="Price" min={0} max={500} step={10} defaultValue={180} format={(v) => `$${v}`} /><Slider label="Disabled" disabled defaultValue={30} /></div></Stage>,
  },
  { id: 'select', title: 'Select & Combobox', description: 'DropSelect for plain option lists, Select for rich options, Combobox for search and multi-select.', keywords: 'dropdown searchable autocomplete', render: SelectDemo },
  { id: 'calendar', title: 'Calendar & Date Picker', description: 'Accessible month grid with roving focus.', keywords: 'date time', render: CalendarDemo },
  { id: 'otp', title: 'Input OTP', description: 'Segmented one-time code input with auto-advance, backspace and paste.', keywords: 'code verification pin', render: OTPDemo },
  { id: 'questionnaire', title: 'Questionnaire', description: 'Step-by-step survey with progress and mixed question types.', keywords: 'survey quiz wizard', render: QuestionnaireDemo },
  {
    id: 'upload', title: 'Attachment / File Upload', description: 'Drag & drop or browse, with per-file progress, size validation and removal.', keywords: 'file drop attachment image',
    render: () => <Grid cols="md:grid-cols-2"><Stage label="Multiple files"><FileUpload upload={demoUpload} /></Stage><Stage label="Single image · disabled"><FileUpload multiple={false} accept="image/*" hint="PNG or JPG up to 2MB" maxSizeMB={2} disabled /></Stage></Grid>,
  },
]
