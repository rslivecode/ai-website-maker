import { useState, useEffect } from 'react'
import { Stage, Row, Grid } from '../kit.jsx'
import { Button, ButtonGroup, Badge, Avatar, AvatarGroup, Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Separator, Skeleton, Spinner, Progress, CircularProgress, Tooltip, Kbd, AspectRatio, Item, Marker, MarkerDot, EmptyState, Placeholder } from '../../ui/base.jsx'
import { useToast } from '../../ui/overlays.jsx'
import { Plus, Download, ArrowRight, Trash2, Mail, ChevronDown, Bold, Italic, Underline, Settings, FileText, CreditCard, Shield, Inbox, Search, FolderOpen, Image as ImageIcon, MoreVertical, Info, Command } from 'lucide-react'

function ProgressDemo() {
  const [v, setV] = useState(35)
  useEffect(() => { const t = setInterval(() => setV((x) => (x >= 100 ? 0 : x + 5)), 700); return () => clearInterval(t) }, [])
  return (
    <Grid cols="md:grid-cols-2">
      <Stage label="Linear"><div className="space-y-5"><Progress value={v} label="Uploading assets" showValue /><Progress value={72} tone="success" label="Storage" showValue /><Progress value={88} tone="warning" label="Bandwidth" showValue /><Progress value={96} tone="danger" label="API quota" showValue /><Progress value={40} size="sm" /></div></Stage>
      <Stage label="Circular"><Row className="gap-6"><CircularProgress value={v} /><CircularProgress value={64} size={88} stroke={9} /><CircularProgress value={92} size={56} stroke={6}>92</CircularProgress></Row></Stage>
    </Grid>
  )
}
function LoadingButton() {
  const [l, setL] = useState(false)
  return <Button loading={l} onClick={() => { setL(true); setTimeout(() => setL(false), 1800) }}>{l ? 'Saving…' : 'Click to save'}</Button>
}
function ToastButtons() {
  const toast = useToast()
  return <Row><Button variant="outline" onClick={() => toast({ variant: 'success', title: 'Changes saved', description: 'Your profile has been updated.' })}>Success toast</Button></Row>
}

export const sections = [
  {
    id: 'button', title: 'Button', description: 'Primary action carrier. Variants express importance; sizes match the control height scale.', keywords: 'cta action click',
    render: () => (
      <>
        <Stage label="Variants"><Row><Button>Primary</Button><Button variant="secondary">Secondary</Button><Button variant="outline">Outline</Button><Button variant="ghost">Ghost</Button><Button variant="destructive">Destructive</Button><Button variant="success">Success</Button><Button variant="dark">Dark</Button><Button variant="link">Link</Button></Row></Stage>
        <Stage label="Sizes & icons"><Row><Button size="sm">Small</Button><Button size="md">Medium</Button><Button size="lg">Large</Button><Button leftIcon={Plus}>New project</Button><Button variant="outline" rightIcon={ArrowRight}>Continue</Button><Button size="icon" variant="outline" aria-label="Download"><Download size={16} /></Button><Button size="icon-sm" variant="ghost" aria-label="Delete"><Trash2 size={16} /></Button></Row></Stage>
        <Stage label="States"><Row><Button>Default</Button><Button disabled>Disabled</Button><LoadingButton /><Button variant="outline" disabled leftIcon={Mail}>Disabled outline</Button><Button className="w-full sm:w-auto">Full width on mobile</Button></Row></Stage>
      </>
    ),
  },
  {
    id: 'button-group', title: 'Button Group', description: 'Joined buttons for related actions, segmented choices and split buttons.', keywords: 'segmented split',
    render: () => {
      const [v, setV] = useState('week')
      return (
        <Stage><Row className="gap-6">
          <ButtonGroup label="Range">{['day', 'week', 'month'].map((x) => <Button key={x} variant="outline" aria-pressed={v === x} className={v === x ? 'bg-brand-50 text-brand-700 !border-brand-300 z-10' : ''} onClick={() => setV(x)}>{x[0].toUpperCase() + x.slice(1)}</Button>)}</ButtonGroup>
          <ButtonGroup label="Formatting"><Button variant="outline" size="icon" aria-label="Bold"><Bold size={16} /></Button><Button variant="outline" size="icon" aria-label="Italic"><Italic size={16} /></Button><Button variant="outline" size="icon" aria-label="Underline"><Underline size={16} /></Button></ButtonGroup>
          <ButtonGroup label="Split"><Button>Publish</Button><Button size="icon" aria-label="More publish options" className="border-l border-brand-500"><ChevronDown size={16} /></Button></ButtonGroup>
        </Row></Stage>
      )
    },
  },
  {
    id: 'badge', title: 'Badge', description: 'Compact status and category labels.', keywords: 'tag label status pill',
    render: () => (
      <Stage><div className="space-y-4">
        <Row><Badge>Neutral</Badge><Badge variant="brand">Brand</Badge><Badge variant="success">Success</Badge><Badge variant="warning">Warning</Badge><Badge variant="danger">Danger</Badge><Badge variant="solid">Solid</Badge><Badge variant="outline">Outline</Badge></Row>
        <Row><Badge variant="success" dot>Active</Badge><Badge variant="warning" dot>Pending</Badge><Badge variant="danger" dot>Failed</Badge><Badge variant="brand" dot>In review</Badge><Badge>Notifications <span className="rounded-full bg-slate-900 px-1.5 text-white">12</span></Badge></Row>
      </div></Stage>
    ),
  },
  {
    id: 'avatar', title: 'Avatar', description: 'User images with initials fallback, status dot and stacked groups.', keywords: 'user profile picture',
    render: () => (
      <Stage><div className="space-y-5">
        <Row className="gap-5">{['xs', 'sm', 'md', 'lg', 'xl'].map((s) => <Avatar key={s} name="Amelia Hart" size={s} />)}</Row>
        <Row className="gap-5"><Avatar name="Daniel Okafor" status="online" /><Avatar name="Priya Raman" status="away" /><Avatar name="Marcus Lindqvist" status="busy" /><Avatar name="Sofia Alvarez" status="offline" /><Avatar name="Broken Image" src="/does-not-exist.png" /></Row>
        <AvatarGroup names={['Amelia Hart', 'Daniel Okafor', 'Priya Raman', 'Marcus Lindqvist', 'Sofia Alvarez', 'Kenji Watanabe']} />
      </div></Stage>
    ),
  },
  {
    id: 'card', title: 'Card', description: 'Container for related content with optional header, footer and interactive hover.', keywords: 'panel container',
    render: () => (
      <Grid>
        <Card><CardHeader><div><CardTitle>Team plan</CardTitle><CardDescription>Collaborate with up to 10 teammates.</CardDescription></div><Badge variant="brand">Popular</Badge></CardHeader><CardContent><p className="text-3xl font-bold">$29<span className="text-sm font-normal text-slate-500">/mo</span></p></CardContent><CardFooter><Button className="w-full">Upgrade</Button></CardFooter></Card>
        <Card interactive><div className="aspect-video overflow-hidden rounded-t-xl"><Placeholder i={0} icon={ImageIcon} /></div><CardContent><CardTitle>Interactive card</CardTitle><CardDescription>Lifts with a shadow on hover; use for clickable items.</CardDescription></CardContent></Card>
        <Card><CardContent className="space-y-3"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-5/6" /><div className="flex gap-2 pt-2"><Skeleton className="h-8 w-20" /><Skeleton className="h-8 w-20" /></div></CardContent></Card>
      </Grid>
    ),
  },
  {
    id: 'separator', title: 'Separator', description: 'Visually divides content horizontally or vertically.', keywords: 'divider hr line',
    render: () => (
      <Stage><div className="space-y-4"><div><h4 className="h4">Account</h4><p className="muted">Manage your profile.</p></div><Separator /><div className="flex h-5 items-center gap-4 text-sm"><span>Docs</span><Separator orientation="vertical" /><span>Pricing</span><Separator orientation="vertical" /><span>Blog</span></div><Separator label="or continue with" /></div></Stage>
    ),
  },
  {
    id: 'skeleton', title: 'Skeleton', description: 'Placeholder shapes that mirror the final layout while data loads.', keywords: 'loading placeholder shimmer',
    render: () => (
      <Stage><div className="grid gap-8 sm:grid-cols-2">
        <div className="flex items-center gap-4"><Skeleton className="h-12 w-12 rounded-full" /><div className="space-y-2"><Skeleton className="h-4 w-40" /><Skeleton className="h-3 w-28" /></div></div>
        <div className="space-y-2"><Skeleton className="h-32 w-full" /><Skeleton className="h-4 w-2/3" /><Skeleton className="h-3 w-1/2" /></div>
      </div></Stage>
    ),
  },
  {
    id: 'spinner', title: 'Spinner', description: 'Indeterminate loading indicator in three sizes.', keywords: 'loader loading',
    render: () => (
      <Stage><Row className="gap-8"><Spinner size={16} className="text-brand-600" /><Spinner size={24} className="text-brand-600" /><Spinner size={40} className="text-brand-600" /><span className="inline-flex items-center gap-2 text-sm text-slate-600"><Spinner className="text-slate-500" />Fetching latest data…</span></Row></Stage>
    ),
  },
  { id: 'progress', title: 'Progress', description: 'Linear and circular progress with semantic tones and a live value.', keywords: 'bar meter', render: () => <ProgressDemo /> },
  {
    id: 'tooltip', title: 'Tooltip', description: 'Short hints on hover and keyboard focus. Dismiss with Escape.', keywords: 'hint help',
    render: () => (
      <Stage><Row className="gap-6 py-6">{['top', 'bottom', 'left', 'right'].map((s) => <Tooltip key={s} side={s} content={`Tooltip on ${s}`}><Button variant="outline" size="sm" className="capitalize">{s}</Button></Tooltip>)}<Tooltip content="Open settings"><Button variant="ghost" size="icon" aria-label="Settings"><Settings size={18} /></Button></Tooltip></Row></Stage>
    ),
  },
  {
    id: 'kbd', title: 'Kbd', description: 'Keyboard shortcut hints.', keywords: 'keyboard shortcut key',
    render: () => <Stage><Row className="gap-6"><span className="inline-flex items-center gap-1 text-sm">Open search <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd></span><span className="inline-flex items-center gap-1 text-sm">Save <Kbd>⌘</Kbd><Kbd>S</Kbd></span><span className="inline-flex items-center gap-1 text-sm">Close <Kbd>Esc</Kbd></span></Row></Stage>,
  },
  {
    id: 'typography', title: 'Typography', description: 'Article typography with headings, lists, quotes and inline code.', keywords: 'prose text article',
    render: () => (
      <Stage><article className="max-w-2xl space-y-4">
        <h3 className="h1">Designing for clarity</h3>
        <p className="lead">Good interfaces get out of the way. They use hierarchy, spacing and restraint to guide attention.</p>
        <p className="text-slate-700">A consistent type scale makes content scannable. Use <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px]">text-sm</code> for body, and reserve larger sizes for headings.</p>
        <blockquote className="border-l-4 border-brand-500 bg-brand-50/50 py-2 pl-4 italic text-slate-700">“Simplicity is the ultimate sophistication.”</blockquote>
        <ul className="list-disc space-y-1 pl-5 text-slate-700 marker:text-brand-500"><li>Keep line length between 60–75 characters.</li><li>Use no more than three font weights.</li><li>Prefer sentence case for UI labels.</li></ul>
      </article></Stage>
    ),
  },
  {
    id: 'aspect-ratio', title: 'Aspect Ratio', description: 'Keeps media at a fixed ratio regardless of container width.', keywords: 'image video ratio',
    render: () => <Grid>{[['16 / 9', 16 / 9], ['4 / 3', 4 / 3], ['1 / 1', 1]].map(([l, r], i) => <div key={l}><AspectRatio ratio={r}><Placeholder i={i} icon={ImageIcon} /></AspectRatio><p className="mt-2 text-center font-mono text-xs text-slate-500">{l}</p></div>)}</Grid>,
  },
  {
    id: 'item', title: 'Item', description: 'Flexible list row with icon/avatar, text, meta and trailing action.', keywords: 'list row',
    render: () => (
      <Stage><div className="mx-auto max-w-xl space-y-2">
        <Item icon={FileText} title="Q4 revenue report.pdf" description="2.4 MB · Updated 2 hours ago" action={<Button variant="ghost" size="icon-sm" aria-label="More"><MoreVertical size={16} /></Button>} />
        <Item avatar="Priya Raman" title="Priya Raman" description="priya@lumenhq.com" meta="Admin" onClick={() => {}} />
        <Item icon={CreditCard} title="Visa ending 4242" description="Expires 08/28" selected action={<Badge variant="success">Default</Badge>} onClick={() => {}} />
        <Item icon={Shield} title="Two-factor authentication" description="Add an extra layer of security" action={<Button size="sm" variant="outline">Enable</Button>} />
      </div></Stage>
    ),
  },
  {
    id: 'marker', title: 'Marker', description: 'Inline highlights and status markers (with optional live pulse).', keywords: 'highlight mark dot',
    render: () => (
      <Stage><div className="space-y-4"><p className="text-slate-700">Text can be <Marker>highlighted</Marker> in <Marker tone="brand">several</Marker> <Marker tone="green">tones</Marker> or <Marker tone="pink">colors</Marker>.</p><Row className="gap-6"><MarkerDot tone="success" pulse>Live</MarkerDot><MarkerDot tone="danger" pulse>Incident</MarkerDot><MarkerDot tone="warning">Degraded</MarkerDot><MarkerDot tone="brand">Syncing</MarkerDot></Row></div></Stage>
    ),
  },
  {
    id: 'empty-state', title: 'Empty State', description: 'Guides users when there is no content, with a clear next action.', keywords: 'no data blank',
    render: () => (
      <Grid cols="md:grid-cols-3">
        <Stage className="rounded-xl border-dashed"><EmptyState icon={Inbox} title="No messages yet" description="When you receive messages they'll show up here." action={<Button leftIcon={Plus}>Compose</Button>} compact /></Stage>
        <Stage className="border-dashed"><EmptyState icon={Search} title="No results found" description="Try a different keyword or remove some filters." action={<Button variant="outline">Clear filters</Button>} compact /></Stage>
        <Stage className="border-dashed"><EmptyState icon={FolderOpen} title="Nothing in this folder" description="Upload files to get started." action={<Button variant="outline" leftIcon={Download}>Upload</Button>} compact /></Stage>
      </Grid>
    ),
  },
]
