import { Palette, Box, FormInput, Navigation, Layers, Table2, Globe, LayoutDashboard, ShoppingBag, BarChart3, LayoutTemplate } from 'lucide-react'
import { sections as ds } from './pages/design-system.jsx'
import { sections as comp } from './pages/components.jsx'
import { sections as adv } from './pages/advanced.jsx'
import { sections as forms } from './pages/forms.jsx'
import { sections as nav } from './pages/navigation.jsx'
import { sections as ov } from './pages/overlays.jsx'
import { sections as data } from './pages/data-display.jsx'
import { sections as web } from './pages/website-blocks.jsx'
import { sections as dash } from './pages/dashboard-blocks.jsx'
import { sections as store } from './pages/storefront-blocks.jsx'
import { sections as charts } from './pages/charts.jsx'
import { advancedSections as treeSections, webSections } from './pages/phase3.jsx'
import { storeSections, dashSections } from './pages/phase2.jsx'
import { navSections, componentSections, formSections, advancedSections, documentSections } from './pages/phase1.jsx'

export const categories = [
  { id: 'design-system', n: 1, title: 'Design System', icon: Palette, description: 'Color, typography, spacing, elevation, sizing and interaction-state foundations shared by every component.', sections: ds },
  { id: 'components', n: 2, title: 'Components', icon: Box, description: 'Core UI building blocks — buttons, badges, avatars, cards, progress, tooltips and more.', sections: [...comp, ...componentSections] },
  { id: 'forms', n: 3, title: 'Form Elements', icon: FormInput, description: 'Accessible inputs, selection controls, date pickers, OTP, file upload and multi-step surveys.', sections: [...forms, ...formSections] },
  { id: 'navigation', n: 4, title: 'Navigation', icon: Navigation, description: 'Breadcrumbs, navbars, sidebars, menus, tabs, pagination, command palette and resizable layouts.', sections: [...nav, ...navSections] },
  { id: 'overlays', n: 5, title: 'Overlays & Interactions', icon: Layers, description: 'Dialogs, sheets, drawers, popovers, accordions, carousels, toasts and alerts.', sections: ov },
  { id: 'data-display', n: 6, title: 'Data Display', icon: Table2, description: 'Tables, data tables, chat messages, code blocks, traces and direction support — plus advanced patterns.', sections: [...data, ...adv, ...advancedSections, ...treeSections] },
  { id: 'website-blocks', n: 7, title: 'Website Blocks', icon: Globe, description: 'Global layout, marketing sections, authentication, pricing, help center and error pages.', sections: [...web, ...webSections] },
  { id: 'dashboard-blocks', n: 8, title: 'Dashboard Blocks', icon: LayoutDashboard, description: 'Headers, stat cards, analytics, user and role management, settings and notification center.', sections: [...dash, ...documentSections, ...dashSections] },
  { id: 'storefront-blocks', n: 9, title: 'Storefront Blocks', icon: ShoppingBag, description: 'Store header, product grid, filters, details, cart, checkout and reviews.', sections: [...store, ...storeSections] },
  { id: 'charts', n: 10, title: 'Charts & Analytics', icon: BarChart3, description: 'Area, bar, line, pie, donut, radar, radial, composed, scatter, funnel and heatmap charts.', sections: charts },
  { id: 'templates', n: 11, title: 'Page Templates', icon: LayoutTemplate, description: 'Four complete, interactive websites that combine the components and blocks.', sections: [] },
]
export const byId = Object.fromEntries(categories.map((c) => [c.id, c]))

export const searchIndex = categories.flatMap((c) => [
  { cat: c.id, catTitle: c.title, id: undefined, title: c.title, text: c.description },
  ...c.sections.map((s) => ({ cat: c.id, catTitle: c.title, id: s.id, title: s.title, text: `${s.description || ''} ${s.keywords || ''}` })),
])
export function search(q) {
  const s = q.trim().toLowerCase()
  if (!s) return []
  return searchIndex
    .map((i) => ({ i, score: i.title.toLowerCase().includes(s) ? 2 : i.text.toLowerCase().includes(s) ? 1 : 0 }))
    .filter((x) => x.score).sort((a, b) => b.score - a.score).map((x) => x.i).slice(0, 30)
}
