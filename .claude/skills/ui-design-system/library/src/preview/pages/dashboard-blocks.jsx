import { useState } from 'react'
import { BlockFrame, StateTabs } from '../kit.jsx'
import { Sidebar } from '../../ui/nav.jsx'
import { Avatar } from '../../ui/base.jsx'
import { Layers } from 'lucide-react'
import * as D from '../../blocks/dashboard.jsx'
import { Logo } from '../../blocks/common.jsx'
import { people } from '../../data/sample.js'

const P = ({ children, label, pad = true }) => <BlockFrame label={label}><div className={pad ? 'bg-slate-50 p-4 sm:p-6' : ''}>{children}</div></BlockFrame>
const mk = (id, title, description, node, keywords) => ({ id, title, description, keywords, render: () => node })

export const sections = [
  mk('dash-header', 'Dashboard Header', 'Breadcrumb, search, notification popover and account menu.', <BlockFrame><div className="min-h-[26rem]"><D.DashboardHeader title="Overview" crumbs={[{ label: 'Home' }, { label: 'Dashboard' }]} /></div></BlockFrame>, 'topbar'),
  mk('dash-sidebar', 'Dashboard Sidebar', 'Collapsible navigation with sections, badges and user footer.', <BlockFrame><div className="h-[30rem]"><Sidebar className="h-full" brand={<Logo />} sections={D.dashNav} footer={(c) => <div className="flex items-center gap-3"><Avatar name="Amelia Hart" size="sm" />{!c && <div className="min-w-0 text-sm"><p className="truncate font-medium">Amelia Hart</p><p className="truncate text-xs text-slate-500">Admin</p></div>}</div>} /></div></BlockFrame>, 'nav'),
  mk('welcome', 'Welcome / Greeting', 'Personalized greeting with key call-outs.', <P><D.Welcome /></P>),
  { id: 'stat-cards', title: 'Statistics Cards', description: 'KPIs with trend and sparkline, with a loading skeleton.', keywords: 'kpi metrics', render: () => <StateTabs states={['ready', 'loading']}>{(s) => <P><D.StatCards loading={s === 'loading'} /></P>}</StateTabs> },
  mk('analytics', 'Analytics Overview', 'Primary trend chart with range filter and a traffic donut.', <P><D.AnalyticsOverview /></P>, 'charts'),
  mk('activity', 'Recent Activity', 'Animated timeline.', <P><div className="max-w-xl"><D.RecentActivity /></div></P>),
  mk('quick-actions', 'Quick Actions', 'Shortcut tiles for common tasks.', <P><div className="max-w-2xl"><D.QuickActions /></div></P>),
  mk('data-table-section', 'Data Table Section', 'Searchable, sortable, filterable orders table.', <P><D.OrdersTable /></P>),
  mk('toolbar', 'Search & Filter Toolbar', 'Combined search, selects and removable filter chips.', <P><D.FilterToolbar /></P>, 'filters'),
  mk('user-mgmt', 'User Management', 'Inline role editing, suspend/remove and an invite dialog.', <P><D.UserManagement /></P>, 'users team'),
  mk('roles', 'Role & Permission Management', 'Permission matrix with dirty-state save.', <P><D.RolePermissions /></P>, 'rbac access'),
  mk('reports', 'Reports & Analytics', 'Revenue chart and downloadable reports list.', <P><D.Reports /></P>),
  mk('settings', 'System Settings', 'Tabbed settings with unsaved-changes handling.', <P><D.SystemSettings /></P>),
  mk('notif-center', 'Notification Center', 'Read/unread filter, mark-all-read and delete.', <P><div className="max-w-2xl"><D.NotificationCenter /></div></P>),
]
