import { useEffect, useLayoutEffect, useRef, useState, useId, useSyncExternalStore } from 'react'

const noop = () => () => {}
/** false on the server and while hydrating pre-rendered HTML, true afterwards: gate portals and other browser-only output with it. */
export const useIsClient = () => useSyncExternalStore(noop, () => true, () => false)

/** Calls handler on a mousedown outside ref (or outside every ref of an array, e.g. a trigger and its portalled popup). */
export function useOutside(ref, handler, active = true) {
  useEffect(() => {
    if (!active) return
    const refs = Array.isArray(ref) ? ref : [ref]
    const h = (e) => { if (refs.some((r) => r.current) && !refs.some((r) => r.current?.contains(e.target))) handler(e) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [ref, handler, active])
}
export function useEscape(handler, active = true) {
  useEffect(() => {
    if (!active) return
    const h = (e) => { if (e.key === 'Escape') handler(e) }
    document.addEventListener('keydown', h)
    return () => document.removeEventListener('keydown', h)
  }, [handler, active])
}
export function useControlled(value, def, onChange) {
  const [inner, setInner] = useState(def)
  const ctl = value !== undefined
  return [ctl ? value : inner, (v) => { if (!ctl) setInner(v); onChange?.(v) }]
}
export function useLoading(ms = 1600) {
  const [loading, setLoading] = useState(false)
  const t = useRef()
  useEffect(() => () => clearTimeout(t.current), [])
  return [loading, (cb) => { setLoading(true); t.current = setTimeout(() => { setLoading(false); cb?.() }, ms) }]
}
export { useId }

/** Roving tabindex for a custom role="radio" group: the checked radio, or (none checked) the first enabled one, is the group's only Tab stop. */
export const radioTabIndex = (i, checked, firstEnabled = 0) => ((checked >= 0 ? checked : firstEnabled) === i ? 0 : -1)
/** onKeyDown for a custom role="radiogroup" (WAI-ARIA radio group): arrow keys move to the next or previous enabled radio, wrap around, and select it. */
export function radioKeys(e) {
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
  if (!step) return
  const radios = [...e.currentTarget.querySelectorAll('[role="radio"]:not(:disabled)')]
  const i = radios.indexOf(e.target.closest('[role="radio"]'))
  if (i < 0) return
  e.preventDefault()
  const next = radios[(i + step + radios.length) % radios.length]
  next.focus(); next.click()
}

/** Keeps a floating panel inside the viewport: flips above the trigger when there is no room below and nudges it sideways when it would overflow. */
export function useAutoPlace(open) {
  const ref = useRef(null)
  const [pos, setPos] = useState({ flip: false, dx: 0 })
  useLayoutEffect(() => {
    if (!open) { setPos((p) => (p.flip || p.dx ? { flip: false, dx: 0 } : p)); return }
    const el = ref.current
    if (!el) return
    const anchor = (el.offsetParent || el.parentElement).getBoundingClientRect()
    const r = el.getBoundingClientRect()
    const vw = document.documentElement.clientWidth, vh = window.innerHeight, pad = 8
    const h = r.height, w = r.width
    const flip = anchor.bottom + 8 + h > vh - pad && anchor.top > vh - anchor.bottom
    let left = r.left
    let dx = 0
    if (left + w > vw - pad) dx = vw - pad - (left + w)
    if (left + dx < pad) dx = pad - left
    setPos({ flip, dx: Math.round(dx) })
  }, [open])
  return { ref, flip: pos.flip, style: pos.dx ? { translate: `${pos.dx}px 0` } : undefined }
}
