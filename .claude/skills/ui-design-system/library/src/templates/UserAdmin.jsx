import { LayoutDashboard, FolderKanban, BarChart3, CreditCard, Settings, Bell, User, LifeBuoy, ShoppingCart } from 'lucide-react'
import { AdminShell } from './shared.jsx'
import * as D from '../blocks/dashboard.jsx'
import * as X from '../blocks/misc.jsx'
import { Logo } from '../blocks/common.jsx'
import { Item, Card, CardHeader, CardTitle, CardDescription, CardContent, Progress, Badge, Button } from '../ui/base.jsx'
import { Questionnaire } from '../ui/forms.jsx'

const sections = [
  { title: 'Workspace', items: [{ label: 'Dashboard', icon: LayoutDashboard }, { label: 'Orders', icon: ShoppingCart }, { label: 'Reports', icon: BarChart3 }, { label: 'Notifications', icon: Bell, badge: 3 }] },
  { title: 'Account', items: [{ label: 'Profile', icon: User }, { label: 'Billing', icon: CreditCard }, { label: 'Settings', icon: Settings }, { label: 'Help', icon: LifeBuoy }] },
]

const Dashboard = () => (
  <>
    <D.Welcome />
    <D.StatCards />
    <D.AnalyticsOverview />
    <div className="grid gap-6 xl:grid-cols-3"><D.RecentActivity className="xl:col-span-1" /><div className="xl:col-span-2"><D.QuickActions /></div></div>
    <D.OrdersTable />
  </>
)

export default function UserAdmin() {
  return (
    <AdminShell current="user-admin" brand={<Logo />} badge="Workspace" user={{ name: 'Amelia Hart', role: 'Account owner' }} sections={sections} pages={{
      Dashboard: <Dashboard />,
      Orders: <><D.FilterToolbar /><D.OrdersTable /></>,
      Reports: <D.Reports />,
      Notifications: <div className="mx-auto max-w-3xl"><D.NotificationCenter /></div>,
      Profile: <X.UserProfile />,
      Billing: <X.SubscriptionManagement />,
      Settings: <X.AccountSettings />,
      Help: <div className="overflow-hidden rounded-xl border border-slate-200 bg-white"><X.HelpCenter /></div>,
    }} />
  )
}
