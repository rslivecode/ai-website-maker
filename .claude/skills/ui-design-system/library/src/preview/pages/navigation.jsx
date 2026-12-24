import { useState, useEffect } from 'react'
import { Stage, Row, Grid, BlockFrame, PageSkeleton } from '../kit.jsx'
import { Button, Avatar, Kbd } from '../../ui/base.jsx'
import { Breadcrumb, Tabs, Pagination, Menubar, NavigationMenu, Navbar, Sidebar, CommandMenu, Resizable, A } from '../../ui/nav.jsx'
import { DropdownMenu, ContextMenu, useToast } from '../../ui/overlays.jsx'
import { Home, Folder, FileText, ChevronDown, LayoutDashboard, Users, BarChart3, Settings, CreditCard, Inbox, Bell, Search, Plus, Copy, Pencil, Trash2, Share2, Download, User, LogOut, Zap, BookOpen, Code2, Shield, MessageSquare, Layers } from 'lucide-react'
const Logo = () => <span className="flex items-center gap-2 text-lg font-bold text-slate-900"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white"><Layers size={18} /></span>Acme</span>

function BreadcrumbDemo() {
  return (
    <Stage><div className="space-y-5">
      <Breadcrumb label="Breadcrumb with chevrons" items={[{ label: 'Home', icon: Home }, { label: 'Projects' }, { label: 'Website redesign' }]} />
      <Breadcrumb label="Breadcrumb with slashes" separator="slash" items={[{ label: 'Dashboard' }, { label: 'Settings' }, { label: 'Billing' }, { label: 'Invoices' }, { label: 'INV-2041' }]} collapse />
    </div></Stage>
  )
}
function TabsDemo() {
  return (
    <Grid cols="lg:grid-cols-1">
      <Stage label="Underline"><Tabs label="Underline tabs" tabs={[{ value: 'overview', label: 'Overview', icon: LayoutDashboard }, { value: 'analytics', label: 'Analytics', icon: BarChart3 }, { value: 'reports', label: 'Reports', count: 4 }, { value: 'disabled', label: 'Disabled', disabled: true }]}>
        {(v) => <p className="text-sm text-slate-600">Content for the <strong>{v}</strong> tab. Use ← → Home End to move between tabs.</p>}</Tabs></Stage>
      <Grid cols="md:grid-cols-2">
        <Stage label="Pills"><Tabs label="Pill tabs" variant="pills" tabs={[{ value: 'a', label: 'Account' }, { value: 'b', label: 'Password' }, { value: 'c', label: 'Team' }]}>{(v) => <p className="text-sm text-slate-600">{v === 'a' ? 'Update your account details.' : v === 'b' ? 'Change your password.' : 'Manage team members.'}</p>}</Tabs></Stage>
        <Stage label="Boxed"><Tabs label="Boxed tabs" variant="boxed" tabs={[{ value: 'm', label: 'Monthly' }, { value: 'y', label: 'Yearly' }]}>{(v) => <p className="text-sm text-slate-600">{v === 'm' ? 'Billed every month.' : 'Billed once a year — save 17%.'}</p>}</Tabs></Stage>
      </Grid>
    </Grid>
  )
}
function PaginationDemo() {
  const [p, setP] = useState(4)
  return <Stage><div className="flex flex-col items-center gap-4"><Pagination page={p} pages={12} onChange={setP} /><p className="muted">Page {p} of 12</p></div></Stage>
}
function DropdownDemo() {
  const toast = useToast()
  const [show, setShow] = useState(true)
  const t = (m) => () => toast({ variant: 'info', title: m })
  return (
    <Grid cols="md:grid-cols-2">
      <Stage label="Dropdown menu"><Row>
        <DropdownMenu trigger={<Button variant="outline" rightIcon={ChevronDown}>Options</Button>} items={[{ heading: true, label: 'Actions' }, { label: 'Edit', icon: Pencil, shortcut: '⌘E', onSelect: t('Edit') }, { label: 'Duplicate', icon: Copy, shortcut: '⌘D', onSelect: t('Duplicate') }, { label: 'Share', icon: Share2, onSelect: t('Share') }, { separator: true }, { label: 'Show sidebar', checked: show, onSelect: () => setShow(!show) }, { separator: true }, { label: 'Delete', icon: Trash2, destructive: true, onSelect: t('Delete') }, { label: 'Archive (unavailable)', disabled: true }]} />
        <DropdownMenu align="end" trigger={<button type="button" aria-label="Account menu" className="rounded-full"><Avatar name="Amelia Hart" status="online" /></button>} items={[{ label: 'Profile', icon: User }, { label: 'Billing', icon: CreditCard }, { label: 'Settings', icon: Settings }, { separator: true }, { label: 'Sign out', icon: LogOut }]} />
      </Row></Stage>
      <Stage label="Context menu (right-click / long-press)"><ContextMenu items={[{ label: 'Open', icon: Folder }, { label: 'Rename', icon: Pencil, shortcut: 'F2' }, { label: 'Copy link', icon: Copy }, { label: 'Download', icon: Download }, { separator: true }, { label: 'Delete', icon: Trash2, destructive: true }]}>
        <div className="flex h-32 items-center justify-center rounded-lg border-2 border-dashed border-slate-300 text-sm text-slate-500">Right-click or long-press here</div></ContextMenu></Stage>
    </Grid>
  )
}
function CommandDemo() {
  const [open, setOpen] = useState(false)
  const toast = useToast()
  useEffect(() => { const h = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((o) => !o) } }; window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h) }, [])
  const n = (m) => () => toast({ variant: 'success', title: m })
  return (
    <Stage><div className="flex flex-col items-center gap-3 py-6">
      <Button variant="outline" onClick={() => setOpen(true)} leftIcon={Search} className="w-72 justify-start text-slate-500"><span className="flex-1 text-left font-normal">Search commands…</span><Kbd>Ctrl K</Kbd></Button>
      <p className="muted">Press <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> anywhere on this page.</p>
      <CommandMenu open={open} onClose={() => setOpen(false)} groups={[
        { title: 'Suggestions', items: [{ label: 'New project', icon: Plus, shortcut: 'N', onSelect: n('New project') }, { label: 'Search documents', icon: FileText, onSelect: n('Search docs') }, { label: 'Invite teammate', icon: Users, onSelect: n('Invite sent') }] },
        { title: 'Navigation', items: [{ label: 'Go to dashboard', icon: LayoutDashboard }, { label: 'Go to analytics', icon: BarChart3 }, { label: 'Go to billing', icon: CreditCard }] },
        { title: 'Settings', items: [{ label: 'Profile', icon: User }, { label: 'Notifications', icon: Bell }, { label: 'Security', icon: Shield }] },
      ]} />
    </div></Stage>
  )
}
const megaPanel = (
  <div className="grid w-[34rem] max-w-[90vw] grid-cols-2 gap-1">
    {[[Zap, 'Automations', 'Run workflows on autopilot'], [BarChart3, 'Analytics', 'Understand your customers'], [MessageSquare, 'Messaging', 'Chat with users in-app'], [Shield, 'Security', 'SSO, audit logs & more'], [Code2, 'Developer API', 'REST & webhooks'], [BookOpen, 'Docs', 'Guides and tutorials']].map(([I, t, d]) => (
      <A key={t} className="flex gap-3 rounded-lg p-3 hover:bg-slate-50"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><I size={18} /></span><span><span className="block text-sm font-medium text-slate-900">{t}</span><span className="block text-xs text-slate-500">{d}</span></span></A>
    ))}
  </div>
)

export const sections = [
  { id: 'breadcrumb', title: 'Breadcrumb', description: 'Shows page location; collapses long paths.', keywords: 'path trail', render: BreadcrumbDemo },
  {
    id: 'navigation-menu', title: 'Navigation Menu', description: 'Desktop navigation with rich hover/click panels. Escape closes.', keywords: 'mega menu header',
    render: () => <BlockFrame><div className="border-b border-slate-200 bg-white p-3"><NavigationMenu wrap items={[{ label: 'Products', panel: megaPanel }, { label: 'Solutions', panel: <div className="w-64"><A className="block rounded-lg p-3 text-sm hover:bg-slate-50">For startups</A><A className="block rounded-lg p-3 text-sm hover:bg-slate-50">For enterprise</A><A className="block rounded-lg p-3 text-sm hover:bg-slate-50">For agencies</A></div> }, { label: 'Pricing' }, { label: 'Resources', panel: <div className="w-64"><A className="block rounded-lg p-3 text-sm hover:bg-slate-50">Blog</A><A className="block rounded-lg p-3 text-sm hover:bg-slate-50">Changelog</A><A className="block rounded-lg p-3 text-sm hover:bg-slate-50">Community</A></div> }]} /></div><PageSkeleton /></BlockFrame>,
  },
  {
    id: 'navbar', title: 'Navbar', description: 'Responsive top bar. Collapses into a menu on screens below 768px.', keywords: 'header top bar',
    render: () => <BlockFrame><Navbar logo={<Logo />} links={[{ label: 'Product' }, { label: 'Pricing' }, { label: 'Customers' }, { label: 'Docs' }]} actions={<><Button variant="ghost">Sign in</Button><Button>Get started</Button></>} /></BlockFrame>,
  },
  {
    id: 'sidebar', title: 'Sidebar', description: 'Collapsible app navigation with sections, badges and a user footer.', keywords: 'side nav drawer',
    render: () => (
      <BlockFrame><div className="flex h-[32rem]"><Sidebar className="h-full" brand={<Logo />} sections={[
        { title: 'Main', items: [{ label: 'Dashboard', icon: LayoutDashboard }, { label: 'Inbox', icon: Inbox, badge: 4 }, { label: 'Customers', icon: Users }, { label: 'Analytics', icon: BarChart3 }] },
        { title: 'Workspace', items: [{ label: 'Billing', icon: CreditCard }, { label: 'Settings', icon: Settings }] }]}
        footer={(c) => <div className="flex items-center gap-3"><Avatar name="Amelia Hart" size="sm" />{!c && <div className="min-w-0 text-sm"><p className="truncate font-medium">Amelia Hart</p><p className="truncate text-xs text-slate-500">amelia@acme.io</p></div>}</div>} /><PageSkeleton className="hidden flex-1 sm:block" /></div></BlockFrame>
    ),
  },
  {
    id: 'menubar', title: 'Menubar', description: 'Desktop-style application menu with keyboard traversal (← → ↑ ↓).', keywords: 'file edit view',
    render: () => <BlockFrame><div className="border-b border-slate-200 bg-white p-3"><Menubar menus={[
      { label: 'File', items: [{ label: 'New file', icon: FileText, shortcut: '⌘N' }, { label: 'Open…', icon: Folder, shortcut: '⌘O' }, { separator: true }, { label: 'Export', icon: Download }, { label: 'Print', disabled: true }] },
      { label: 'Edit', items: [{ label: 'Undo', shortcut: '⌘Z' }, { label: 'Redo', shortcut: '⇧⌘Z' }, { separator: true }, { label: 'Copy', icon: Copy, shortcut: '⌘C' }] },
      { label: 'View', items: [{ label: 'Zoom in' }, { label: 'Zoom out' }, { label: 'Full screen' }] }]} /></div><PageSkeleton /></BlockFrame>,
  },
  { id: 'pagination', title: 'Pagination', description: 'Windowed page numbers with ellipsis.', keywords: 'pages next', render: PaginationDemo },
  { id: 'tabs', title: 'Tabs', description: 'Three styles with arrow-key navigation and ARIA tab semantics.', keywords: 'tab panel', render: TabsDemo },
  { id: 'menus', title: 'Dropdown & Context Menu', description: 'Keyboard-navigable menus with icons, shortcuts, checkbox items and destructive actions.', keywords: 'dropdown context right click', render: DropdownDemo },
  { id: 'command', title: 'Command Menu', description: 'Searchable command palette. Open with Ctrl/⌘ + K.', keywords: 'palette search spotlight', render: CommandDemo },
  {
    id: 'resizable', title: 'Resizable Layout', description: 'Drag the handle or use arrow keys to resize panels.', keywords: 'split pane panel',
    render: () => (
      <Stage pad={false}><div className="space-y-4 p-4">
        <Resizable className="h-64" panels={[{ defaultSize: 36, min: 20, content: <div className="p-2 pr-3 sm:p-4"><p className="mb-2 px-2 text-xs font-semibold uppercase text-slate-500">Files</p>{['index.jsx', 'App.jsx', 'styles.css'].map((f) => <p key={f} className="truncate rounded px-2 py-1.5 text-sm hover:bg-slate-100">{f}</p>)}</div> }, { defaultSize: 70, content: <Resizable direction="vertical" className="h-full rounded-none border-0" panels={[{ defaultSize: 60, content: <div className="p-4 text-sm text-slate-600">Editor pane — drag the divider horizontally or vertically.</div> }, { defaultSize: 40, min: 20, content: <div className="bg-slate-50 p-4 font-mono text-xs text-slate-600">$ npm run dev<br />ready in 312 ms</div> }]} /> }]} />
      </div></Stage>
    ),
  },
]
