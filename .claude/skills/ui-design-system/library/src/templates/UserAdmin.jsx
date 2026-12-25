import { LayoutDashboard, BarChart3, CreditCard, Settings, Bell, User, LifeBuoy, ShoppingCart } from 'lucide-react'
import { AdminShell } from './shared.jsx'
import * as D from '../blocks/dashboard.jsx'
import * as X from '../blocks/misc.jsx'
import { Logo } from '../blocks/common.jsx'
const sections = [
  { title: 'Workspace', items: [{ label: 'Dashboard', icon: LayoutDashboard }, { label: 'Orders', icon: ShoppingCart }, { label: 'Reports', icon: BarChart3 }, { label: 'Notifications', icon: Bell, badge: 3 }] },
  { title: 'Account', items: [{ label: 'Profile', icon: User }, { label: 'Billing', icon: CreditCard }, { label: 'Settings', icon: Settings }, { label: 'Help', icon: LifeBuoy }] },
]
const titles = {
  Dashboard: 'Workspace overview', Orders: 'Track orders', Reports: 'Revenue and reports', Notifications: 'Your notifications',
  Profile: 'Your profile', Billing: 'Plan and billing', Settings: 'Account settings', Help: 'Get help',
}

const Dashboard = () => (
  <>
    <D.Welcome />
    <D.StatCards />
    <D.AnalyticsOverview />
    <div className="grid gap-6 xl:grid-cols-3"><D.RecentActivity className="xl:col-span-1" /><D.QuickActions className="xl:col-span-2" /></div>
    <D.OrdersTable />
  </>
)

export default function UserAdmin() {
  return (
    <AdminShell current="user-admin" brand={<Logo />} user={{ name: 'Amelia Hart', role: 'Account owner' }} sections={sections} titles={titles} pages={{
      Dashboard: <Dashboard />,
      Orders: <><D.FilterToolbar /><D.OrdersTable /></>,
      Reports: <D.Reports />,
      Notifications: <div className="max-w-3xl"><D.NotificationCenter /></div>,
      Profile: <X.UserProfile />,
      Billing: <X.SubscriptionManagement />,
      Settings: <X.AccountSettings />,
      Help: <div className="overflow-hidden rounded-xl border border-slate-200 bg-white"><X.HelpCenter /></div>,
    }} />
  )
}
