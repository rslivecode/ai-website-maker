import { useState, useRef, useLayoutEffect } from 'react'
import { MapPin, Plus, Minus, Locate, Phone, Navigation } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { Button, Badge } from '../ui/base.jsx'
import { SearchInput } from '../ui/forms.jsx'

export const stores = [
  { id: 's1', name: 'Downtown Flagship', addr: '120 Market Street', x: 520, y: 300, hours: 'Open · closes 9 PM', phone: '(555) 010-1200', open: true, km: 0.8 },
  { id: 's2', name: 'Riverside Market', addr: '8 Quay Road', x: 300, y: 430, hours: 'Open · closes 8 PM', phone: '(555) 010-4410', open: true, km: 1.9 },
  { id: 's3', name: 'Hillcrest Mall', addr: '77 Summit Avenue', x: 720, y: 170, hours: 'Closed · opens 10 AM', phone: '(555) 010-7782', open: false, km: 3.2 },
  { id: 's4', name: 'Airport Terminal 2', addr: 'Departures Level', x: 880, y: 440, hours: 'Open 24 hours', phone: '(555) 010-9000', open: true, km: 8.4 },
  { id: 's5', name: 'University Corner', addr: '3 College Lane', x: 210, y: 210, hours: 'Open · closes 11 PM', phone: '(555) 010-3355', open: true, km: 2.6 },
]
const W = 1000, H = 600

/** Dependency-free interactive map (SVG). Drag to pan, +/- to zoom, pins are keyboard-focusable. Swap the SVG layer for Leaflet/Mapbox tiles in production. */
export function LocationMap({ pins = stores, selected, onSelect, className }) {
  const [view, setView] = useState({ x: 0, y: 0, k: 1 })
  const drag = useRef(null); const svg = useRef(null)
  // The map covers its box ("slice"), so part of it can sit outside: `box` is the rendered scale and the hidden margins, in map units.
  const [box, setBox] = useState({ s: 1, ox: 0, oy: 0 })
  useLayoutEffect(() => {
    const el = svg.current
    const ro = new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; const s = Math.max(w / W, h / H); setBox({ s, ox: (W - w / s) / 2, oy: (H - h / s) / 2 }) })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const clamp = (v) => { const k = Math.min(3, Math.max(1, v.k)); return { k, x: Math.min(box.ox, Math.max(W * (1 - k) - box.ox, v.x)), y: Math.min(box.oy, Math.max(H * (1 - k) - box.oy, v.y)) } }
  const zoom = (d) => setView((v) => { const k = v.k + d; const cx = W / 2, cy = H / 2; return clamp({ k, x: cx - ((cx - v.x) / v.k) * k, y: cy - ((cy - v.y) / v.k) * k }) })
  const down = (e) => { if (e.target.closest('[data-pin]')) return; drag.current = { sx: e.clientX, sy: e.clientY, v: view }; e.currentTarget.setPointerCapture(e.pointerId) }
  const move = (e) => { const d = drag.current; if (!d) return; const s = 1 / box.s; setView(clamp({ k: d.v.k, x: d.v.x + (e.clientX - d.sx) * s, y: d.v.y + (e.clientY - d.sy) * s })) }
  const up = () => { drag.current = null }
  const focusPin = (p) => setView((v) => clamp({ k: Math.max(v.k, 1.6), x: W / 2 - p.x * Math.max(v.k, 1.6), y: H / 2 - p.y * Math.max(v.k, 1.6) }))
  const k = view.k
  return (
    <div className={cn('relative h-60 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:h-[26rem]', className)}>
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" role="group" aria-label="Map of store locations. Drag to pan." className="absolute inset-0 h-full w-full touch-none select-none cursor-grab active:cursor-grabbing" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <g transform={`translate(${view.x} ${view.y}) scale(${k})`}>
          <rect width={W} height={H} className="fill-[var(--map-land)]" />
          <path d="M0 470 C 180 430, 260 520, 430 480 S 700 380, 1000 470 L1000 600 L0 600Z" className="fill-[var(--map-water)]" />
          <rect x="560" y="60" width="170" height="110" rx="18" className="fill-[var(--map-park)]" /><rect x="90" y="300" width="130" height="80" rx="18" className="fill-[var(--map-park)]" />
          <g className="stroke-[var(--map-road)] fill-none" strokeLinecap="round">
            <path d="M0 250 H1000" strokeWidth="14" /><path d="M0 120 C 300 160, 600 90, 1000 140" strokeWidth="10" /><path d="M420 0 V470" strokeWidth="14" /><path d="M740 0 C 700 200, 780 330, 760 480" strokeWidth="10" />
            <path d="M130 0 V460" strokeWidth="8" /><path d="M0 340 H700" strokeWidth="8" /><path d="M560 250 V470" strokeWidth="8" /><path d="M880 0 V420" strokeWidth="8" />
          </g>
          {pins.map((p) => { const on = selected === p.id; return (
            <g key={p.id} data-pin role="button" tabIndex={0} aria-label={`${p.name}, ${p.addr}`} aria-pressed={on} transform={`translate(${p.x} ${p.y}) scale(${1 / (k * box.s)})`}
              onClick={() => onSelect?.(p)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect?.(p))} className="cursor-pointer outline-none [&:focus-visible_path]:stroke-[var(--color-slate-900)]">
              <ellipse cx="0" cy="2" rx="9" ry="3.5" fill="rgba(0,0,0,.25)" />
              <path d="M0 0 C -16 -18, -20 -26, -20 -34 a20 20 0 1 1 40 0 C 20 -26, 16 -18, 0 0Z" fill={on ? 'var(--color-brand-600)' : p.open ? '#334155' : '#67768d'} stroke="#fff" strokeWidth="2.5" className={cn('transition-colors', on && 'drop-shadow-md')} />
              <circle cx="0" cy="-34" r="7" fill="#fff" />
              {on && <g transform="translate(0 -62)"><rect x="-70" y="-30" width="140" height="30" rx="8" fill="#0f172a" stroke="rgba(255,255,255,0.35)" strokeWidth="1" /><text textAnchor="middle" y="-10" fontSize="13" fontWeight="600" fill="#fff">{p.name}</text></g>}
            </g>
          ) })}
        </g>
      </svg>
      <div className="absolute right-3 top-3 flex flex-col gap-1" role="group" aria-label="Map controls">
        <Button size="icon-sm" variant="outline" className="bg-white" aria-label="Zoom in" disabled={k >= 3} onClick={() => zoom(0.5)}><Plus size={16} /></Button>
        <Button size="icon-sm" variant="outline" className="bg-white" aria-label="Zoom out" disabled={k <= 1} onClick={() => zoom(-0.5)}><Minus size={16} /></Button>
        <Button size="icon-sm" variant="outline" className="bg-white" aria-label="Reset view" onClick={() => setView({ x: 0, y: 0, k: 1 })}><Locate size={16} /></Button>
      </div>
      <p aria-hidden className="pointer-events-none absolute bottom-2 left-3 rounded bg-white/90 px-1.5 py-0.5 text-xs text-slate-600">Illustrative map</p>
      {selected && <span className="sr-only" role="status">{pins.find((p) => p.id === selected)?.name} selected</span>}
      <MapFocus pins={pins} selected={selected} focus={focusPin} />
    </div>
  )
}
function MapFocus({ pins, selected, focus }) {
  const last = useRef(null)
  if (selected && selected !== last.current) { last.current = selected; const p = pins.find((x) => x.id === selected); if (p) queueMicrotask(() => focus(p)) }
  if (!selected) last.current = null
  return null
}

/** Store locator: searchable list + map, selection synced. */
export function StoreLocator() {
  const [q, setQ] = useState(''); const [sel, setSel] = useState(null)
  const list = stores.filter((s) => (s.name + s.addr).toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="grid overflow-hidden rounded-xl border border-slate-200 bg-white grid-cols-1 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <div className="flex max-h-[24rem] lg:max-h-[34rem] flex-col border-b border-slate-200 lg:border-b-0 lg:border-r">
        <div className="p-3"><SearchInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search stores…" aria-label="Search stores" /></div>
        <ul className="scroll-thin flex-1 divide-y divide-slate-100 overflow-auto">
          {list.map((s) => (
            <li key={s.id} className={cn(sel === s.id && 'bg-brand-50')}><button type="button" aria-pressed={sel === s.id} onClick={() => setSel(s.id)} className={cn('block w-full p-3 text-left transition-colors', sel !== s.id && 'hover:bg-slate-50')}>
              <div className="flex items-center justify-between gap-2"><span className="flex items-center gap-2 font-medium"><MapPin size={16} aria-hidden className="text-brand-600" />{s.name}</span><span className="shrink-0 text-xs text-slate-500">{s.km} km</span></div>
              <p className="mt-0.5 pl-6 text-sm text-slate-600">{s.addr}</p>
              <p className="mt-1 flex items-center gap-1.5 pl-6 text-xs"><Badge variant={s.open ? 'success' : 'neutral'} dot>{s.open ? 'Open' : 'Closed'}</Badge><span className="text-slate-500">{s.hours.split('· ')[1] || s.hours}</span></p>
            </button>
              {sel === s.id && <div className="flex items-center gap-2 px-3 pb-3 pl-9 text-sm text-slate-600"><Phone size={14} aria-hidden />{s.phone}<Button size="sm" variant="outline" leftIcon={Navigation} className="ml-auto" aria-label={`Directions to ${s.name}`}>Directions</Button></div>}
            </li>
          ))}
          {!list.length && <li className="p-6 text-center text-sm text-slate-500">No stores match “{q}”.</li>}
        </ul>
      </div>
      <LocationMap pins={list} selected={sel} onSelect={(p) => setSel(p.id)} className="rounded-none border-0 sm:h-[26rem] lg:h-auto lg:min-h-[34rem]" />
    </div>
  )
}
