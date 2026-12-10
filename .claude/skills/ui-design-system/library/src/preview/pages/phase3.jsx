import { useState } from 'react'
import { FileCode2, FileText, Image as ImageIcon, Settings, Package } from 'lucide-react'
import { Stage, Grid, BlockFrame } from '../kit.jsx'
import { TreeView, OrgChart } from '../../ui/tree.jsx'
import { LocationMap, StoreLocator, stores } from '../../blocks/maps.jsx'

const files = [
  { id: 'src', label: 'src', children: [
    { id: 'components', label: 'components', children: [{ id: 'btn', label: 'Button.jsx', icon: FileCode2, meta: '2 KB' }, { id: 'card', label: 'Card.jsx', icon: FileCode2, meta: '1 KB' }, { id: 'modal', label: 'Modal.jsx', icon: FileCode2, meta: '3 KB' }] },
    { id: 'pages', label: 'pages', children: [{ id: 'home', label: 'Home.jsx', icon: FileCode2 }, { id: 'about', label: 'About.jsx', icon: FileCode2 }, { id: 'admin', label: 'admin', children: [{ id: 'dash', label: 'Dashboard.jsx', icon: FileCode2 }] }] },
    { id: 'assets', label: 'assets', children: [{ id: 'logo', label: 'logo.svg', icon: ImageIcon }, { id: 'hero', label: 'hero.jpg', icon: ImageIcon, meta: '240 KB' }] },
    { id: 'main', label: 'main.jsx', icon: FileCode2 } ] },
  { id: 'public', label: 'public', children: [{ id: 'fav', label: 'favicon.ico', icon: ImageIcon }] },
  { id: 'pkg', label: 'package.json', icon: Package }, { id: 'readme', label: 'README.md', icon: FileText }, { id: 'cfg', label: 'vite.config.js', icon: Settings },
]
const categories = [
  { id: 'men', label: 'Men', meta: '128', children: [{ id: 'm1', label: 'Shirts', meta: '42' }, { id: 'm2', label: 'Shoes', meta: '36', children: [{ id: 'm21', label: 'Sneakers' }, { id: 'm22', label: 'Boots' }] }, { id: 'm3', label: 'Accessories', meta: '50' }] },
  { id: 'women', label: 'Women', meta: '204', children: [{ id: 'w1', label: 'Dresses', meta: '80' }, { id: 'w2', label: 'Bags', meta: '64' }] },
  { id: 'kids', label: 'Kids', meta: '71' },
]
function TreeDemo() {
  const [s, setS] = useState(null)
  return (
    <Grid cols="md:grid-cols-2">
      <Stage label="File explorer — arrows, Home/End, Enter">
        <TreeView data={files} defaultExpanded={['src', 'components']} onSelect={(n) => setS(n.label)} label="Project files" />
        <p className="mt-3 text-xs text-slate-500" role="status">Selected: {s || 'none'}</p>
      </Stage>
      <Stage label="Category tree (no folder icons)">
        <TreeView icons={false} data={categories} defaultExpanded={['men']} label="Categories" />
      </Stage>
    </Grid>
  )
}

const org = { id: 'ceo', name: 'Amelia Hart', role: 'CEO', children: [
  { id: 'cto', name: 'Daniel Okafor', role: 'CTO', children: [{ id: 'e1', name: 'Kenji Watanabe', role: 'Eng. Manager', children: [{ id: 'e11', name: 'Sofia Alvarez', role: 'Frontend' }, { id: 'e12', name: 'Omar Haddad', role: 'Backend' }] }, { id: 'e2', name: 'Priya Raman', role: 'Design Lead' }] },
  { id: 'cfo', name: 'Marcus Lindqvist', role: 'CFO', children: [{ id: 'f1', name: 'Isla Murphy', role: 'Accounts' }] },
  { id: 'coo', name: 'Grace Okoye', role: 'COO', children: [{ id: 'o1', name: 'Hiro Tanaka', role: 'Operations' }, { id: 'o2', name: 'Bianca Rossi', role: 'Support' }, { id: 'o3', name: 'Chen Wei', role: 'Logistics' }] },
] }
const OrgDemo = () => <OrgChart data={org} />

function MapDemo() {
  const [sel, setSel] = useState('s1')
  return <BlockFrame><div className="p-4"><LocationMap selected={sel} onSelect={(p) => setSel(p.id)} className="h-[26rem]" pins={stores} /></div></BlockFrame>
}
const LocatorDemo = () => <BlockFrame><div className="bg-slate-50 p-4"><StoreLocator /></div></BlockFrame>

export const advancedSections = [
  { id: 'adv-tree', title: 'Advanced: Tree view', description: 'Expandable hierarchy with full keyboard support — file explorers, categories and nested navigation.', keywords: 'folders nested hierarchy explorer categories', render: TreeDemo },
  { id: 'adv-orgchart', title: 'Advanced: Org chart', description: 'Hierarchy chart with collapsible branches, zoom and selection.', keywords: 'organization team structure hierarchy staff', render: () => <Stage><OrgDemo /></Stage> },
]
export const webSections = [
  { id: 'map', title: 'Interactive Map', description: 'Pan and zoom map with focusable pins. Swap the SVG layer for Leaflet or Mapbox in production.', keywords: 'location pins contact address', render: MapDemo },
  { id: 'store-locator', title: 'Store Locator', description: 'Searchable store list synced with the map, with open/closed status.', keywords: 'branches find nearest map list shops', render: LocatorDemo },
]
