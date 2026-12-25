# Component API index (props signatures)

Auto-extracted from `library/src`. Import paths are relative to `src/`. All UI primitives use `cn()` from `lib/cn.js`, so `className` always overrides. Icons come from `lucide-react`.
Toasts: wrap the app in `<ToastProvider>` (`ui/overlays.jsx`) and call `const toast = useToast()` then `toast({ variant: 'success', title, description, duration?, action? })` (variants: info, success, warning, error; returns id).
Format: `lib/format.js` exports `LOCALE`, `CURRENCY` (set per project), `CHART_COLORS`, `money(n)`, `moneyCompact(n)` (currency for chart axes, e.g. ৳1.2K), `compact(n)`.
Theme: `initTheme()` before first render + `useTheme()` / `<ThemeToggle/>` / `<ThemeSwitch/>`.

Variants quick reference
- Button `variant`: primary, secondary, outline, ghost, destructive, success, link, dark · `size`: sm(32) md(40) lg(44) icon icon-sm
- Badge `variant`: neutral, brand, success, warning, danger, solid, outline · `dot`
- Avatar `size`: xs sm md lg xl 2xl · `status`: online away busy offline
- Alert `variant`: info, success, warning, error (NOT "danger")

## ui/base.jsx
```
function Spinner({ size = 16, className, label = 'Loading' })
function Button({ variant = 'primary', size = 'md', loading, disabled, leftIcon: L, rightIcon: R, className, children, as: As = 'button', type, ...p })
function ButtonGroup({ children, className, label })
function Badge({ variant = 'neutral', dot, className, children })
function Avatar({ name = 'User', src, size = 'md', status, className })
function AvatarGroup({ names, max = 4, size = 'sm' })
function Card({ className, children, interactive, as: As = 'div', ...p })
const CardHeader = ({ className, children }) =>
const CardTitle = ({ className, children }) =>
const CardDescription = ({ className, children }) =>
const CardContent = ({ className, children }) =>
const CardFooter = ({ className, children }) =>
function Separator({ orientation = 'horizontal', label, className })
const Skeleton = ({ className }) =>
function Progress({ value = 0, tone = 'brand', label, showValue, className, size = 'md' })
function CircularProgress({ value = 0, size = 72, stroke = 7, label = 'Progress', children })
function Tooltip({ content, children, side = 'top', className })
const Kbd = ({ children, className }) =>
const AspectRatio = ({ ratio = 16 / 9, children, className }) =>
function Item({ icon: Icon, avatar, title, description, meta, action, onClick, className, selected })
const Marker = ({ children, tone = 'yellow', className }) =>
const MarkerDot = ({ tone = 'brand', pulse, children }) =>
function EmptyState({ icon: Icon = Inbox, title, description, action, className, compact })
function Placeholder({ i = 0, icon: Icon, className, label, text })
const CheckCircle = ({ done }) =>
function Alert({ variant = 'info', title, children, onClose, className, action })
```

## ui/forms.jsx
```
function Label({ htmlFor, required, children, className })
function Field({ label, hint, error, success, required, children, className, htmlFor })
function Input({ invalid, valid, className, ...p })
function Textarea({ invalid, valid, className, rows = 4, maxLength, value, onChange, ...p })
function InputGroup({ left, right, leftAddon, rightAddon, invalid, valid, className, children, ...p })
function Checkbox({ checked, defaultChecked, onChange, indeterminate, label, description, disabled, id, className, "aria-label": ariaLabel })
function RadioGroup({ options, value, defaultValue, onChange, name, label, orientation = 'vertical', cards })
function Switch({ checked, defaultChecked, onChange, label, description, disabled, id, "aria-label": ariaLabel })
function Toggle({ pressed, defaultPressed, onChange, children, icon: Icon, label, disabled, variant = 'ghost', size = 'md' })
function ToggleGroup({ items, type = 'single', value, defaultValue, onChange, label, size = 'md' })
function ChipGroup({ items, value, onChange, label = 'Category', className })
function QuantityStepper({ value, onChange, min = 1, max = 99, size = 'md', label = 'quantity', className })
function Slider({ min = 0, max = 100, step = 1, value, defaultValue = 50, onChange, label, format = (x) => x, disabled })
function DropSelect({ options, onChange, value, defaultValue, ...p })
function Select({ options, value, defaultValue, onChange, placeholder = 'Select an option', invalid, valid, disabled, id, required, className, chevron = true, menuWidth = 0, ...aria })
function Combobox({ options, value, defaultValue, onChange, placeholder = 'Search…', multi, id, invalid, valid, required, loading, ...aria })
function Calendar({ value, onChange, min, max, autoFocus })
const fmtDate = (d) =>
function DatePicker({ value, defaultValue, onChange, placeholder = 'Pick a date', id, invalid, valid, disabled, min, max, className, 'aria-describedby': describedBy })
function InputOTP({ length = 6, value, onChange, onComplete, invalid, disabled, className })
function FileUpload({ accept, multiple = true, maxSizeMB = 5, hint = 'PNG, JPG or PDF up to 5MB', disabled, onChange, upload, onUploaded })
function Questionnaire({ questions, onFinish })
function SearchInput({ value, onChange, placeholder = 'Search…', className, ...p })
```

## ui/nav.jsx
```
const A = ({ children, className, onClick, ...p }) =>
function Breadcrumb({ items, separator = 'chevron', collapse, label = 'Breadcrumb' })
function Tabs({ tabs, value, defaultValue, onChange, variant = 'underline', className, children, label })
function Pagination({ page, pages, onChange, className, label = 'Pagination' })
function Menubar({ menus })
function NavigationMenu({ label = 'Main', items, wrap = false })
function Navbar({ logo, links, actions, sticky, className, activeLink, mobileFooter })
function Sidebar({ brand, sections, footer, active, onSelect, collapsible = true, className, defaultCollapsed = false })
function CommandMenu({ open, onClose, groups, placeholder = 'Type a command or search…' })
function Resizable({ panels, direction = 'horizontal', className })
```

## ui/overlays.jsx
```
function Dialog({ open, onClose, title, description, children, footer, size = 'md' })
function AlertDialog({ open, onClose, onConfirm, title, description, confirmText = 'Confirm', cancelText = 'Cancel', destructive })
function Sheet({ open, onClose, title, description, side = 'right', children, footer, className })
function Drawer({ open, onClose, title, description, children, footer })
function Popover({ trigger, children, align = 'start', side = 'bottom', className, label = 'Popover' })
function HoverCard({ trigger, children, className })
function Collapsible({ trigger, children, defaultOpen = false, open: o, onChange, className })
function Accordion({ items, type = 'single', defaultOpen = [], className, flush })
function Carousel({ slides, autoPlay, className, label = 'Carousel' })
function SlideDots({ count, index, onPick, label = (n) => `Go to item ${n}`, light, className })
const useToast = () =>
function ToastProvider({ children })
function ScrollArea({ children, className, orientation = 'vertical', label = 'Scrollable content' })
function MenuItems({ items, onClose, className })
function DropdownMenu({ trigger, items, align = 'start', label })
function ContextMenu({ items, children, className })
```

## ui/data.jsx
```
function Table({ children, className, caption })
const THead = ({ children }) =>
const TH = ({ children, className, sort, onSort, ...p }) =>
const TR = ({ children, className, selected, ...p }) =>
const TD = ({ children, className, ...p }) =>
function DataTable({ columns, rows, pageSize = 5, searchKeys, selectable, state = 'ready', onRetry, toolbar, filterKey, filterOptions, emptyTitle = 'No results found', caption, rowKey = 'id', selected, onSelectChange })
function CodeBlock({ code, language = 'jsx', title, className })
function Bubble({ own, children, time, status, className })
function TypingIndicator()
function Message({ name, avatar, time, children, own, role })
function MessageScroller({ messages, onSend, className, placeholder = 'Write a message…', typing })
function Trace({ steps })
function Direction({ dir, children, className })
```

## ui/datetime.jsx
```
function DateRangePicker({ value, defaultValue, onChange, placeholder = 'Select date range', presets = true, className, align = 'start' })
function TimePicker({ value, defaultValue = '09:00', onChange, minuteStep = 5, label = 'Time', disabled, className })
function TimeRange({ value, defaultValue = { from: '09:00', to: '17:00' }, onChange })
```

## ui/flow.jsx
```
function Stepper({ steps, current = 0, onStepClick, orientation = 'horizontal', className, label = 'Progress' })
function Timeline({ items, className })
function RatingInput({ value, defaultValue = 0, onChange, max = 5, allowHalf = false, readOnly = false, size = 24, label = 'Rating', showValue = false, className })
```

## ui/dnd.jsx
```
function SortableList({ items, onChange, render, className })
function KanbanBoard({ columns, onChange, className })
```

## ui/calendar.jsx
```
const EVENT_COLORS
function FullCalendar({ events, onChange, defaultView = 'month', className })
```

## ui/editor.jsx
```
function RichTextEditor({ value, defaultValue = '', onChange, placeholder = 'Start writing…', minHeight = '12rem', maxLength, label = 'Rich text editor', className })
```

## ui/tree.jsx
```
function TreeView({ data, defaultExpanded = [], selected, defaultSelected = null, onSelect, label = 'Tree', icons = true, className })
function OrgChart({ data, onSelect, className })
```

## ui/theme.jsx
```
function ThemeToggle({ className, variant = 'ghost' })
function ThemeSwitch()
```

## ui/charts.jsx
```
function ChartTooltip({ active, payload, label, formatter })
function ToggleLegend({ series, hidden, onToggle })
function ChartCard({ title, description, series, ranges, data, summary, state: forced, height = 300, children, className, table })
function AreaChartView({ data, series, xKey = 'label', stacked, fmt = fmtK, tipFmt })
function BarChartView({ data, series, xKey = 'month', stacked, horizontal, fmt = fmtK, tipFmt })
function LineChartView({ data, series, xKey = 'label', fmt = fmtK, tipFmt })
function PieChartView({ data, donut, center })
function RadarChartView({ data, series })
function RadialChartView({ data })
const FINANCE_SERIES
function ComposedChartView({ data, series = FINANCE_SERIES, xKey = 'month', fmt = moneyCompact, tipFmt = money })
function ScatterChartView({ data })
function FunnelChartView({ data })
function Heatmap({ data, hours = ['8a', '9a', '10a', '11a', '12p', '1p', '2p', '3p', '4p', '5p', '6p', '7p'] })
function Sparkline({ data, color = CHART_COLORS[0], height = 36 })
function MiniTable({ rows, cols })
```

## blocks/common.jsx
```
function useEmailForm(onValid)
const statusBadge = (s) =>
const Logo = ({ name = 'Acme', className, light }) =>
function SectionHeader({ eyebrow, title, description, align = 'center', className, action })
const Band = ({ children, className, tone = 'white', id }) =>
function Stars({ value, size = 14, count })
function ProductCard({ p, i = 0, onAdd })
```

## blocks/global.jsx
```
function AnnouncementBar({ children = <><span className="font-semibold">New:</span> Automations 2.0 is live — build workflows in minutes.</>, cta = 'Learn more', dismissible = true })
const mainNav
function SiteHeader({ nav = mainNav, sticky, cta = 'Get started', links = ['Product', 'Solutions', 'Pricing', 'Resources', 'Company'], navLabel, className })
function MobileNavDrawer({ open, onClose, links })
function SiteFooter({ minimal, dark = true })
function BackToTop({ scrollEl, force })
function CookieBanner({ inline, onDone })
```

## blocks/marketing.jsx
```
function Hero({ variant = 'split' })
function Features({ variant = 'grid' })
function FeaturedSection()
function Services()
function ProductsSection()
function Categories()
function PopularTools()
function HowItWorks()
function Benefits()
function WhyChooseUs()
function Stats({ tone = 'brand' })
function Testimonials()
function CustomerReviews({ compact })
function TrustedBy()
const plans
function Pricing({ onSelect })
function PricingComparison()
const faqs
function FAQ()
const posts
function BlogLatest()
function CTA()
function Newsletter()
function TrustBadges()
function Gallery()
function VideoSection()
```

## blocks/misc.jsx
```
function ContactForm()
function ContactInfo()
const ContactSection = () =>
function AboutUs()
function TeamMembers()
function SubscriptionManagement()
function UserProfile()
function AccountSettings()
function HelpCenter()
function BlogArticle()
function SearchResults()
function StatusPage({ code, icon: Icon, title, description, actions, tone = 'brand', children })
const NotFound = () =>
function ServerError({ onBack })
function ErrorPage({ onRetry })
function Maintenance()
function EmptyStatePage()
```

## blocks/auth.jsx
```
function AuthCard({ icon: Icon, title, description, children, footer, className })
function StrengthMeter({ value })
function Login()
function Signup()
function ForgotPassword()
function ResetPassword()
function EmailVerification({ email = 'amelia@acme.io' })
function TwoFactor()
```

## blocks/dashboard.jsx
```
function DashboardHeader({ title = 'Dashboard', crumbs, actions, onMenu, user = { name: 'Amelia Hart' }, menuItems = defaultAccountMenu })
const dashNav
function Welcome({ name = 'Amelia' })
function StatCard({ label, value, change, note = 'vs last week', icon: I, data, color = C[0], loading })
function StatCards({ loading })
function AnalyticsOverview()
function RecentActivity({ items = activity, className })
function QuickActions({ className })
function FilterToolbar({ onExport, onAdd })
function OrdersTable()
function UserManagement()
function RolePermissions()
function Reports()
function SystemSettings()
function NotificationCenter()
```

## blocks/store.jsx
```
function StoreHeader({ cartCount = 2, onCart, sticky, categories = ['New', 'Women', 'Men', 'Footwear', 'Home', 'Tech', 'Sale'], className })
function StoreHero({ onShop })
function ServiceStrip()
function ProductCategories()
function FeaturedProducts({ onAdd, onShop })
function ProductFilters({ value, onChange, onClear, header = true })
function ProductGrid({ withFilters = true, state = 'ready' })
function ProductGallery()
function ProductDetails({ onAdd })
const seedCart
function OrderSummary({ items, shipping, discount = 0, cta, note })
function ShoppingCart({ onCheckout })
function Checkout()
function RelatedProducts()
const StoreReviews = () =>
function StoreFooter()
```

## blocks/documents.jsx
```
function printElement(el)
function Invoice({ data })
function Receipt({ data })
```

## blocks/apps.jsx
```
function POSScreen()
function RestaurantMenu()
function ReservationForm()
function AttendanceSheet()
function ClassRoutine()
function RechargeFlow()
```

## blocks/maps.jsx
```
const stores
function LocationMap({ pins = stores, selected, onSelect, className })
function StoreLocator()
```

## templates/shared.jsx
```
const templates
function TemplateBar({ current })
function AdminShell({ current, brand, sections, pages, titles = {}, user, defaultPage })
```
