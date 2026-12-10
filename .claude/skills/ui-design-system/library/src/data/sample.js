// Deterministic sample data (seeded) so previews are stable between renders.
let seed = 42
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }

export const CHART_COLORS = ['#4f46e5', '#0d9488', '#d97706', '#e11d48', '#0284c7', '#7c3aed']

const start = new Date('2026-09-10')
export const daily = Array.from({ length: 90 }, (_, i) => {
  const d = new Date(start); d.setDate(start.getDate() + i)
  const trend = 1 + i / 120
  return {
    date: d.toISOString().slice(0, 10),
    label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    visitors: Math.round((900 + rnd() * 500) * trend + (d.getDay() % 6 === 0 ? -250 : 0)),
    signups: Math.round((60 + rnd() * 50) * trend),
    revenue: Math.round((2400 + rnd() * 1800) * trend),
    orders: Math.round((38 + rnd() * 26) * trend),
  }
})

export const monthly = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => ({
  month: m, revenue: 42000 + i * 3800 + Math.round(rnd() * 9000), expenses: 28000 + i * 1900 + Math.round(rnd() * 5000), profit: 0,
  desktop: 1200 + Math.round(rnd() * 900) + i * 60, mobile: 900 + Math.round(rnd() * 800) + i * 90, tablet: 300 + Math.round(rnd() * 250),
})).map((r) => ({ ...r, profit: r.revenue - r.expenses }))

export const trafficSources = [
  { name: 'Organic search', value: 4120 }, { name: 'Direct', value: 2860 }, { name: 'Referral', value: 1540 },
  { name: 'Social', value: 1120 }, { name: 'Email', value: 760 },
]
export const skills = [
  { metric: 'Speed', current: 86, previous: 70 }, { metric: 'Reliability', current: 92, previous: 80 }, { metric: 'Support', current: 78, previous: 82 },
  { metric: 'Security', current: 95, previous: 88 }, { metric: 'Usability', current: 84, previous: 68 }, { metric: 'Value', current: 74, previous: 72 },
]
export const goals = [
  { name: 'Revenue', value: 82, fill: '#4f46e5' }, { name: 'Signups', value: 67, fill: '#0d9488' }, { name: 'Retention', value: 54, fill: '#d97706' }, { name: 'NPS', value: 91, fill: '#0284c7' },
]
export const scatter = Array.from({ length: 40 }, () => { const spend = Math.round(200 + rnd() * 4800); return { spend, conversions: Math.round(spend / 55 + (rnd() - 0.5) * 30 + 8), size: Math.round(40 + rnd() * 160) } })
export const funnel = [
  { name: 'Visitors', value: 12400, fill: '#4f46e5' }, { name: 'Sign-ups', value: 6200, fill: '#6366f1' }, { name: 'Activated', value: 3900, fill: '#818cf8' }, { name: 'Trial', value: 2100, fill: '#a5b4fc' }, { name: 'Paid', value: 940, fill: '#c7d2fe' },
]
export const heat = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, di) => ({
  day: d, hours: Array.from({ length: 12 }, (_, h) => Math.round(Math.max(0, 20 + 60 * Math.sin(((h + 1) / 12) * Math.PI) * (di > 4 ? 0.5 : 1) + rnd() * 25))),
}))

export const people = [
  { id: 1, name: 'Amelia Hart', email: 'amelia.hart@northwind.io', role: 'Admin', status: 'Active', plan: 'Enterprise', spend: 12480, joined: '2025-02-14' },
  { id: 2, name: 'Daniel Okafor', email: 'd.okafor@brightlabs.co', role: 'Editor', status: 'Active', plan: 'Pro', spend: 3290, joined: '2025-04-02' },
  { id: 3, name: 'Priya Raman', email: 'priya@lumenhq.com', role: 'Viewer', status: 'Pending', plan: 'Starter', spend: 0, joined: '2026-10-21' },
  { id: 4, name: 'Marcus Lindqvist', email: 'marcus@fjordworks.se', role: 'Editor', status: 'Suspended', plan: 'Pro', spend: 1840, joined: '2025-07-19' },
  { id: 5, name: 'Sofia Alvarez', email: 'sofia.alvarez@kitebox.mx', role: 'Admin', status: 'Active', plan: 'Enterprise', spend: 9120, joined: '2024-11-30' },
  { id: 6, name: 'Kenji Watanabe', email: 'kenji@orbitlabs.jp', role: 'Viewer', status: 'Active', plan: 'Starter', spend: 290, joined: '2026-01-08' },
  { id: 7, name: 'Hannah Becker', email: 'h.becker@stackhaus.de', role: 'Editor', status: 'Active', plan: 'Pro', spend: 4410, joined: '2025-09-12' },
  { id: 8, name: 'Omar Haddad', email: 'omar@sandstone.ae', role: 'Viewer', status: 'Pending', plan: 'Pro', spend: 120, joined: '2026-11-02' },
  { id: 9, name: 'Chloe Martin', email: 'chloe@parcel.fr', role: 'Editor', status: 'Active', plan: 'Starter', spend: 640, joined: '2026-03-25' },
  { id: 10, name: 'Liam O’Connor', email: 'liam@greenfield.ie', role: 'Viewer', status: 'Suspended', plan: 'Starter', spend: 75, joined: '2025-12-01' },
  { id: 11, name: 'Zara Patel', email: 'zara@quill.in', role: 'Admin', status: 'Active', plan: 'Enterprise', spend: 15200, joined: '2024-08-17' },
  { id: 12, name: 'Noah Fischer', email: 'noah@helix.ch', role: 'Editor', status: 'Active', plan: 'Pro', spend: 2760, joined: '2026-05-09' },
]

export const products = [
  { id: 1, name: 'Aero Runner Sneakers', price: 129, was: 159, rating: 4.7, reviews: 312, category: 'Footwear', badge: 'Best seller' },
  { id: 2, name: 'Linen Overshirt', price: 78, rating: 4.5, reviews: 148, category: 'Apparel' },
  { id: 3, name: 'Canvas Weekender Bag', price: 164, was: 190, rating: 4.8, reviews: 96, category: 'Bags', badge: 'Sale' },
  { id: 4, name: 'Ceramic Pour-over Set', price: 56, rating: 4.6, reviews: 211, category: 'Home' },
  { id: 5, name: 'Noise-Cancelling Headphones', price: 249, rating: 4.4, reviews: 540, category: 'Tech', badge: 'New' },
  { id: 6, name: 'Merino Crew Sweater', price: 98, rating: 4.9, reviews: 77, category: 'Apparel' },
  { id: 7, name: 'Minimal Leather Wallet', price: 49, rating: 4.3, reviews: 389, category: 'Accessories' },
  { id: 8, name: 'Smart Desk Lamp', price: 89, was: 109, rating: 4.5, reviews: 132, category: 'Home', badge: 'Sale' },
]
export const orders = [
  { id: 'ORD-10482', customer: 'Amelia Hart', total: 284.5, status: 'Delivered', date: '2026-12-01', items: 3 },
  { id: 'ORD-10481', customer: 'Daniel Okafor', total: 129, status: 'Shipped', date: '2026-12-02', items: 1 },
  { id: 'ORD-10480', customer: 'Priya Raman', total: 612.2, status: 'Processing', date: '2026-12-03', items: 5 },
  { id: 'ORD-10479', customer: 'Marcus Lindqvist', total: 56, status: 'Cancelled', date: '2026-12-04', items: 1 },
  { id: 'ORD-10478', customer: 'Sofia Alvarez', total: 347.9, status: 'Delivered', date: '2026-12-05', items: 4 },
  { id: 'ORD-10477', customer: 'Kenji Watanabe', total: 98, status: 'Processing', date: '2026-12-06', items: 1 },
  { id: 'ORD-10476', customer: 'Hannah Becker', total: 213.4, status: 'Shipped', date: '2026-12-06', items: 2 },
]
export const activity = [
  { id: 1, who: 'Amelia Hart', what: 'published the report', target: 'Q4 Revenue Summary', time: '2 min ago', type: 'success' },
  { id: 2, who: 'Daniel Okafor', what: 'invited 3 teammates to', target: 'Growth workspace', time: '18 min ago', type: 'info' },
  { id: 3, who: 'System', what: 'flagged a failed payment for', target: 'Invoice #3041', time: '1 hr ago', type: 'danger' },
  { id: 4, who: 'Sofia Alvarez', what: 'upgraded the plan to', target: 'Enterprise', time: '3 hr ago', type: 'success' },
  { id: 5, who: 'Kenji Watanabe', what: 'commented on', target: 'Onboarding flow v2', time: 'Yesterday', type: 'info' },
]
export const money = (n) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: n % 1 ? 2 : 0 })
export const compact = (n) => Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n)

/* ───────── Phase 1 samples (calendar, board, invoice) ───────── */
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const dayOffset = (n) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return iso(d) }
/** Events are relative to today so the calendar always has something visible. */
export const calendarEvents = [
  { id: 'e1', title: 'Team standup', date: dayOffset(0), start: '09:30', end: '10:00', color: 'brand' },
  { id: 'e2', title: 'Design review', date: dayOffset(0), start: '11:00', end: '12:30', color: 'warning' },
  { id: 'e3', title: 'Lunch with Priya', date: dayOffset(0), start: '13:00', end: '14:00', color: 'success' },
  { id: 'e4', title: 'Parent–teacher meeting', date: dayOffset(1), start: '10:00', end: '11:30', color: 'sky' },
  { id: 'e5', title: 'Sprint planning', date: dayOffset(1), start: '14:00', end: '15:30', color: 'brand' },
  { id: 'e6', title: 'Vendor call', date: dayOffset(2), start: '09:00', end: '09:45', color: 'danger' },
  { id: 'e7', title: 'Exam: Mathematics', date: dayOffset(3), start: '08:30', end: '10:30', color: 'danger' },
  { id: 'e8', title: 'Inventory check', date: dayOffset(3), start: '15:00', end: '16:00', color: 'success' },
  { id: 'e9', title: 'Annual day rehearsal', date: dayOffset(5), start: '13:30', end: '16:30', color: 'warning' },
  { id: 'e10', title: 'Product demo', date: dayOffset(-2), start: '16:00', end: '17:00', color: 'brand' },
  { id: 'e11', title: 'Staff meeting', date: dayOffset(-4), start: '10:00', end: '11:00', color: 'sky' },
  { id: 'e12', title: 'Quarterly review', date: dayOffset(8), start: '11:00', end: '12:00', color: 'brand' },
  { id: 'e13', title: 'Team lunch', date: dayOffset(0), start: '12:30', end: '13:00', color: 'sky' },
  { id: 'e14', title: 'Hiring sync', date: dayOffset(0), start: '15:30', end: '16:00', color: 'danger' },
]
export const kanbanColumns = [
  { id: 'todo', title: 'To do', tone: 'neutral', cards: [
    { id: 'k1', title: 'Write onboarding copy', tag: 'Docs', due: 'Dec 14', assignee: 'Priya Raman' },
    { id: 'k2', title: 'Audit color contrast on dashboard', tag: 'Design', due: 'Dec 16', assignee: 'Amelia Hart' },
    { id: 'k3', title: 'Research competitor pricing', tag: 'Research', assignee: 'Omar Haddad' } ] },
  { id: 'doing', title: 'In progress', tone: 'brand', cards: [
    { id: 'k4', title: 'Build invoice PDF export', tag: 'Feature', due: 'Dec 12', assignee: 'Daniel Okafor' },
    { id: 'k5', title: 'Fix cart total rounding', tag: 'Bug', due: 'Dec 11', assignee: 'Kenji Watanabe' } ] },
  { id: 'review', title: 'In review', tone: 'warning', cards: [
    { id: 'k6', title: 'Attendance sheet mobile layout', tag: 'Design', assignee: 'Sofia Alvarez' } ] },
  { id: 'done', title: 'Done', tone: 'success', cards: [
    { id: 'k7', title: 'Set up design tokens', tag: 'Design', assignee: 'Amelia Hart' },
    { id: 'k8', title: 'Dark mode support', tag: 'Feature', assignee: 'Marcus Lindqvist' } ] },
]
export const invoiceData = {
  number: 'INV-2026-0142', status: 'due', issued: '2026-12-01', due: '2026-12-15', currency: 'USD', taxRate: 8, discount: 50,
  from: { name: 'Northwind Studio', lines: ['21 Harbor Street', 'Lisbon, Portugal 1100-148', 'billing@northwind.studio'] },
  to: { name: 'Brightlabs Inc.', lines: ['Attn: Daniel Okafor', '455 Market Street, Suite 12', 'San Francisco, CA 94105'] },
  items: [
    { id: 1, desc: 'Brand identity & guidelines', note: 'Logo, color system, typography', qty: 1, rate: 2400 },
    { id: 2, desc: 'Website design (12 pages)', note: 'Responsive Figma files', qty: 12, rate: 180 },
    { id: 3, desc: 'Front-end development', note: 'React + Tailwind, per hour', qty: 36, rate: 85 },
    { id: 4, desc: 'Copywriting', note: 'Per page', qty: 8, rate: 60 },
  ],
  notes: 'Payment is due within 14 days. Late payments incur a 1.5% monthly fee. Thank you for your business!',
  bank: ['Bank: First Harbor Bank', 'Account: 0042 8812 3391', 'Reference: INV-2026-0142'],
}
export const receiptData = {
  store: 'Corner Market', address: '14 Elm Street, Springfield', phone: '(555) 014-2290', order: '#A-10482', cashier: 'Sofia A.', register: 'POS-02', date: '2026-12-08 14:32',
  items: [{ name: 'Whole milk 1L', qty: 2, price: 1.8 }, { name: 'Sourdough loaf', qty: 1, price: 4.5 }, { name: 'Free-range eggs (12)', qty: 1, price: 5.25 }, { name: 'Arabica coffee 250g', qty: 1, price: 8.9 }, { name: 'Apples (kg)', qty: 1.4, price: 3.2 }],
  discount: 2, taxRate: 5, method: 'Cash', tendered: 40,
}
