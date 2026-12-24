import { useEffect, useLayoutEffect, useRef, useState, useId, useSyncExternalStore } from 'react'

// Safari does not focus a button when it is clicked, so arrow keys and Escape would miss a menu or select that was just opened,
// and a closed dialog could not hand focus back. Focus it before the click handlers run; other browsers have already done so.
// Buttons that cancel mousedown (editor toolbars) ask to leave the focus where it is.
if (typeof window !== 'undefined' && !window.__uiClickFocus) {
  window.__uiClickFocus = true
  let keep = false
  window.addEventListener('mousedown', (e) => { keep = e.defaultPrevented })
  window.addEventListener('click', (e) => {
    const b = e.detail > 0 && !keep && e.target.closest?.('button')
    if (b && !b.disabled && !b.contains(document.activeElement)) b.focus({ preventScroll: true })
  }, true)
}

const noop = () => () => {}
/** false on the server and while hydrating pre-rendered HTML, true afterwards: gate portals and other browser-only output with it. */
export const useIsClient = () => useSyncExternalStore(noop, () => true, () => false)

/** Calls handler on a mousedown outside ref (or outside every ref of an array, e.g. a trigger and its portalled popup). */
export function useOutside(ref, handler, active = true) {
  useEffect(() => {
    if (!active) return
    const refs = Array.isArray(ref) ? ref : [ref]
    const h = (e) => {
      if (!refs.some((r) => r.current) || refs.some((r) => r.current?.contains(e.target))) return
      // A popup opened from inside this one (a Select in a Popover) is portalled after it, so a click there is not "outside".
      const pop = e.target.closest?.('[data-popup]')
      if (pop && refs.some((r) => r.current?.matches('[data-popup]') && r.current.compareDocumentPosition(pop) & Node.DOCUMENT_POSITION_FOLLOWING)) return
      handler(e)
    }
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

/** Put the returned ref on a sideways-scrolling box: while content is hidden past its end, the box gets data-more, and index.css fades that edge as a "scroll me" hint. */
export function useScrollHint() {
  const ref = useRef()
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => el.toggleAttribute('data-more', el.scrollWidth - el.clientWidth - Math.abs(el.scrollLeft) > 2)
    const size = new ResizeObserver(update)
    size.observe(el)
    if (el.firstElementChild) size.observe(el.firstElementChild)
    el.addEventListener('scroll', update, { passive: true })
    return () => { size.disconnect(); el.removeEventListener('scroll', update) }
  }, [])
  return ref
}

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

/** Position (fixed) for a popup portalled to <body>, so dialogs, tables and cards never clip it. Put `ref` and `style` on the popup.
 *  Follows the anchor on scroll/resize, flips when its side has no room and stays inside the viewport.
 *  matchWidth makes the popup as wide as the anchor (at least minWidth). */
export function usePopup(anchor, open, { align = 'start', side = 'bottom', matchWidth = false, minWidth = 0, gap = 6 } = {}) {
  const ref = useRef(null)
  const [style, setStyle] = useState({ position: 'fixed', left: 0, top: 0 })
  useLayoutEffect(() => {
    if (!open) return
    const update = () => {
      const a = anchor.current?.getBoundingClientRect(), el = ref.current
      if (!a || !el) return
      const vw = document.documentElement.clientWidth, vh = window.innerHeight, pad = 8
      const width = matchWidth ? Math.max(a.width, minWidth) : undefined
      const w = width ?? el.offsetWidth, h = el.offsetHeight
      const below = vh - a.bottom - gap - pad, above = a.top - gap - pad
      const up = side === 'top' ? h <= above || above > below : h > below && above > below
      const x = align === 'end' ? a.right - w : align === 'center' ? a.left + (a.width - w) / 2 : a.left
      const y = up ? a.top - gap - h : a.bottom + gap
      const onScreen = a.bottom > 0 && a.top < vh
      const next = { position: 'fixed', left: Math.round(Math.max(pad, Math.min(x, vw - w - pad))), top: Math.round(onScreen ? Math.max(pad, Math.min(y, vh - h - pad)) : y), ...(width ? { width } : {}) }
      setStyle((s) => (s.left === next.left && s.top === next.top && s.width === next.width ? s : next))
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(anchor.current); if (ref.current) ro.observe(ref.current)
    window.addEventListener('resize', update); window.addEventListener('scroll', update, true)
    return () => { ro.disconnect(); window.removeEventListener('resize', update); window.removeEventListener('scroll', update, true) }
  }, [open, anchor, align, side, matchWidth, minWidth, gap])
  return { ref, style }
}

/** onKeyDown helper: Tab cycles through the controls inside `el` (a portalled popup is not next to its trigger in the page order). */
export function trapTab(e, el) {
  if (e.key !== 'Tab' || !el?.contains(e.target)) return
  e.stopPropagation()
  const els = [...el.querySelectorAll('a[href],button:not(:disabled):not([tabindex="-1"]),input:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"])')].filter((x) => x.offsetParent !== null || x.getClientRects().length)
  const i = els.indexOf(document.activeElement)
  if (!els.length) e.preventDefault()
  else if (e.shiftKey ? i <= 0 : i === els.length - 1) { e.preventDefault(); els[e.shiftKey ? els.length - 1 : 0].focus() }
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
