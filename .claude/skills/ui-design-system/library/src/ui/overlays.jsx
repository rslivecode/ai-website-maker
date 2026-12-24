import { useState, useRef, useEffect, useId, useCallback, createContext, useContext, cloneElement, isValidElement } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronDown, ChevronLeft, ChevronRight, Check, AlertTriangle } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { useOutside, useEscape, useControlled, useAutoPlace, usePopup, trapTab, useIsClient } from '../lib/hooks.js'
import { Button } from './base.jsx'
/* ───────── Modal base: portal, scrim, focus trap, scroll lock ───────── */
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])'
function Modal({ open, onClose, children, labelledBy, describedBy, role = 'dialog', side, className, dismissible = true, panelProps = {} }) {
  const ref = useRef()
  const prev = useRef()
  useEscape(() => dismissible && onClose(), open)
  useEffect(() => {
    if (!open) return
    prev.current = document.activeElement
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    setTimeout(() => { const el = ref.current?.querySelector('[data-autofocus]') || ref.current?.querySelector(FOCUSABLE) || ref.current; el?.focus() }, 30)
    return () => { document.body.style.overflow = old; prev.current?.focus?.() }
  }, [open])
  const trap = (e) => {
    if (e.key !== 'Tab') return
    const els = [...ref.current.querySelectorAll(FOCUSABLE)].filter((x) => x.offsetParent !== null)
    if (!els.length) return
    const f = els[0], l = els[els.length - 1]
    if (e.shiftKey && document.activeElement === f) { e.preventDefault(); l.focus() }
    else if (!e.shiftKey && document.activeElement === l) { e.preventDefault(); f.focus() }
  }
  const variants = {
    center: { initial: { opacity: 0, scale: 0.96, y: 8 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.96 } },
    right: { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' } },
    left: { initial: { x: '-100%' }, animate: { x: 0 }, exit: { x: '-100%' } },
    bottom: { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } },
    top: { initial: { y: '-100%' }, animate: { y: 0 }, exit: { y: '-100%' } },
  }[side || 'center']
  const pos = { center: 'items-center justify-center p-4', right: 'justify-end', left: 'justify-start', bottom: 'items-end justify-center', top: 'items-start justify-center' }[side || 'center']
  const client = useIsClient()
  if (!client) return null   // server render / hydration: no document.body yet
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className={cn('fixed inset-0 z-[100] flex', pos)} onKeyDown={trap}>
          <motion.div className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => dismissible && onClose()} aria-hidden />
          <motion.div ref={ref} role={role} aria-modal="true" aria-labelledby={labelledBy} aria-describedby={describedBy} tabIndex={-1} {...variants} transition={{ type: 'spring', stiffness: 420, damping: 38 }} className={cn('relative z-10 flex max-h-full flex-col bg-white shadow-xl focus:outline-none', className)} {...panelProps}>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>, document.body)
}

const sizeCls = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }

export function Dialog({ open, onClose, title, description, children, footer, size = 'md' }) {
  const id = useId()
  return (
    <Modal open={open} onClose={onClose} labelledBy={`${id}-t`} describedBy={description ? `${id}-d` : undefined} className={cn('w-full rounded-xl', sizeCls[size])}>
      <div className="flex items-start justify-between gap-4 p-5 pb-3">
        <div><h2 id={`${id}-t`} className="text-lg font-semibold text-slate-900">{title}</h2>{description && <p id={`${id}-d`} className="mt-1 text-sm text-slate-500">{description}</p>}</div>
        <Button variant="ghost" size="icon-sm" aria-label="Close dialog" onClick={onClose}><X size={16} /></Button>
      </div>
      <div className="scroll-thin overflow-y-auto px-5 py-2">{children}</div>
      {footer && <div className="flex flex-col-reverse gap-2 p-5 pt-4 sm:flex-row sm:justify-end">{footer}</div>}
    </Modal>
  )
}

export function AlertDialog({ open, onClose, onConfirm, title, description, confirmText = 'Confirm', cancelText = 'Cancel', destructive }) {
  const id = useId()
  return (
    <Modal open={open} onClose={onClose} role="alertdialog" labelledBy={`${id}-t`} describedBy={`${id}-d`} className="w-full max-w-md rounded-xl" dismissible={false}>
      <div className="flex gap-4 p-5">
        <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-full', destructive ? 'bg-danger-50 text-danger-600' : 'bg-brand-50 text-brand-600')}><AlertTriangle size={20} aria-hidden /></span>
        <div><h2 id={`${id}-t`} className="text-lg font-semibold">{title}</h2><p id={`${id}-d`} className="mt-1 text-sm text-slate-500">{description}</p></div>
      </div>
      <div className="flex justify-end gap-2 rounded-b-xl bg-slate-50 px-5 py-3">
        <Button variant="outline" data-autofocus onClick={onClose}>{cancelText}</Button>
        <Button variant={destructive ? 'destructive' : 'primary'} onClick={() => { onConfirm?.(); onClose() }}>{confirmText}</Button>
      </div>
    </Modal>
  )
}

export function Sheet({ open, onClose, title, description, side = 'right', children, footer, className }) {
  const id = useId()
  const w = side === 'left' || side === 'right' ? 'h-full w-[22rem] max-w-[90vw]' : cn('w-full max-h-[85vh]', (side === 'top' ? 'rounded-b-xl' : 'rounded-t-xl'))
  return (
    <Modal open={open} onClose={onClose} side={side} labelledBy={`${id}-t`} className={cn(w, side === 'right' && 'border-l border-slate-200', side === 'left' && 'border-r border-slate-200', className)}>
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 p-5">
        <div><h2 id={`${id}-t`} className="text-lg font-semibold">{title}</h2>{description && <p className="mt-1 text-sm text-slate-500">{description}</p>}</div>
        <Button variant="ghost" size="icon-sm" aria-label="Close" onClick={onClose}><X size={16} /></Button>
      </div>
      <div className="scroll-thin flex-1 overflow-y-auto p-5">{children}</div>
      {footer && <div className="flex justify-end gap-2 border-t border-slate-100 p-4">{footer}</div>}
    </Modal>
  )
}

/** Bottom drawer with drag-to-dismiss handle */
export function Drawer({ open, onClose, title, description, children, footer }) {
  const id = useId()
  return (
    <Modal open={open} onClose={onClose} side="bottom" labelledBy={`${id}-t`} className="w-full max-w-lg rounded-t-2xl"
      panelProps={{ drag: 'y', dragConstraints: { top: 0, bottom: 0 }, dragElastic: { top: 0, bottom: 0.6 }, onDragEnd: (_, i) => (i.offset.y > 100 || i.velocity.y > 500) && onClose() }}>
      <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 cursor-grab rounded-full bg-slate-300" aria-hidden />
      <div className="px-5 pb-2 pt-4 text-center sm:text-left"><h2 id={`${id}-t`} className="text-lg font-semibold">{title}</h2>{description && <p className="mt-1 text-sm text-slate-500">{description}</p>}</div>
      <div className="scroll-thin overflow-y-auto px-5 py-2">{children}</div>
      <div className="flex flex-col gap-2 p-5">{footer}</div>
    </Modal>
  )
}

/** Puts the popup's ARIA attributes and handlers on the trigger element itself (a <span> may not carry aria-expanded or aria-haspopup). */
function triggerWith(trigger, props) {
  if (!isValidElement(trigger)) return <button type="button" {...props}>{trigger}</button>
  const own = trigger.props
  return cloneElement(trigger, { ...props, onClick: (e) => { own.onClick?.(e); props.onClick?.(e) }, onKeyDown: (e) => { own.onKeyDown?.(e); props.onKeyDown?.(e) } })
}

/* ───────── Popover ───────── */
export function Popover({ trigger, children, align = 'start', side = 'bottom', className, label = 'Popover' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(); const id = useId(); const client = useIsClient()
  const place = usePopup(ref, open, { align, side, gap: 8 })
  const close = () => { setOpen(false); ref.current?.querySelector('[aria-haspopup]')?.focus() }
  useOutside([ref, place.ref], () => setOpen(false), open)
  // The panel is portalled, so focus moves into it; Tab cycles inside and Escape returns to the trigger (without closing a dialog around it).
  useEffect(() => { if (open) place.ref.current?.focus({ preventScroll: true }) }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  const onKey = (e) => { if (!open) return; if (e.key === 'Escape') { e.stopPropagation(); close() } else trapTab(e, place.ref.current) }
  return (
    <div ref={ref} className="relative inline-block" onKeyDown={onKey}>
      <span className="inline-flex">{triggerWith(trigger, { 'aria-haspopup': 'dialog', 'aria-expanded': open, 'aria-controls': open ? id : undefined, onClick: () => setOpen(!open) })}</span>
      {client && createPortal(<AnimatePresence>
        {open && (
          <motion.div data-popup tabIndex={-1} ref={place.ref} style={place.style} id={id} role="dialog" aria-label={label} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}
            className={cn('z-[300] min-w-56 max-w-[calc(100vw-1rem)] rounded-lg border border-slate-200 bg-white p-4 shadow-lg focus:outline-none', className)}>
            {typeof children === 'function' ? children(close) : children}
          </motion.div>
        )}
      </AnimatePresence>, document.body)}
    </div>
  )
}

export function HoverCard({ trigger, children, className }) {
  const [open, setOpen] = useState(false)
  const t = useRef()
  const place = useAutoPlace(open)
  const show = () => { clearTimeout(t.current); t.current = setTimeout(() => setOpen(true), 150) }
  const hide = () => { clearTimeout(t.current); t.current = setTimeout(() => setOpen(false), 150) }
  useEffect(() => () => clearTimeout(t.current), [])
  return (
    <span className="relative inline-block" onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide}>
      {trigger}
      <AnimatePresence>
        {open && <motion.div ref={place.ref} style={place.style} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }} className={cn('absolute left-0 z-40 w-72 max-w-[calc(100vw-1rem)]', place.flip ? 'bottom-full mb-2' : 'top-full mt-2', ' rounded-lg border border-slate-200 bg-white p-4 shadow-lg', className)}>{children}</motion.div>}
      </AnimatePresence>
    </span>
  )
}

/* ───────── Collapsible & Accordion ───────── */
export function Collapsible({ trigger, children, defaultOpen = false, open: o, onChange, className }) {
  const [open, setOpen] = useControlled(o, defaultOpen, onChange)
  const id = useId()
  return (
    <div className={className}>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-3 text-left">
        {trigger}<ChevronDown size={16} className={cn('shrink-0 text-slate-500 transition-transform', open && 'rotate-180')} aria-hidden />
      </button>
      <AnimatePresence initial={false}>
        {open && <motion.div id={id} role="region" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">{children}</motion.div>}
      </AnimatePresence>
    </div>
  )
}

export function Accordion({ items, type = 'single', defaultOpen = [], className, flush }) {
  const [open, setOpen] = useState(defaultOpen)
  const toggle = (k) => setOpen((o) => (o.includes(k) ? o.filter((x) => x !== k) : type === 'single' ? [k] : [...o, k]))
  const uid = useId()
  const btns = useRef([])
  const onKey = (e, i) => {
    const n = items.length
    const m = { ArrowDown: 1, ArrowUp: -1 }[e.key]
    if (m) { e.preventDefault(); btns.current[(i + m + n) % n]?.focus() }
    if (e.key === 'Home') { e.preventDefault(); btns.current[0]?.focus() }
    if (e.key === 'End') { e.preventDefault(); btns.current[n - 1]?.focus() }
  }
  return (
    <div className={cn(!flush && 'divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white', flush && 'divide-y divide-slate-200 border-y border-slate-200', className)}>
      {items.map((it, i) => {
        const k = it.id ?? i, on = open.includes(k)
        return (
          <div key={k}>
            <h3><button ref={(el) => (btns.current[i] = el)} type="button" id={`${uid}-b${k}`} aria-expanded={on} aria-controls={`${uid}-p${k}`} onKeyDown={(e) => onKey(e, i)} onClick={() => toggle(k)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-slate-900 hover:bg-slate-50">
              {it.title}<ChevronDown size={18} className={cn('shrink-0 text-slate-500 transition-transform duration-200', on && 'rotate-180')} aria-hidden /></button></h3>
            <AnimatePresence initial={false}>
              {on && <motion.div id={`${uid}-p${k}`} role="group" aria-labelledby={`${uid}-b${k}`} initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden"><div className="px-5 pb-4 text-sm leading-relaxed text-slate-600">{it.content}</div></motion.div>}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}

/* ───────── Carousel ───────── */
export function Carousel({ slides, autoPlay, className, label = 'Carousel' }) {
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const [paused, setPaused] = useState(false)
  const go = useCallback((n) => { setDir(n > i ? 1 : -1); setI((n + slides.length) % slides.length) }, [i, slides.length])
  useEffect(() => { if (!autoPlay || paused) return; const t = setTimeout(() => go(i + 1), 4000); return () => clearTimeout(t) }, [autoPlay, paused, i, go])
  return (
    <div role="region" aria-roledescription="carousel" aria-label={label} tabIndex={0} onKeyDown={(e) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1) }} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} className={cn('group relative overflow-hidden rounded-xl', className)}>
      <div className="relative aspect-[16/7] w-full">
        <AnimatePresence initial={false} custom={dir}>
          <motion.div key={i} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`} className="absolute inset-0" custom={dir}
            variants={{ enter: (d) => ({ x: `${d * 100}%` }), center: { x: 0 }, exit: (d) => ({ x: `${d * -100}%` }) }} initial="enter" animate="center" exit="exit" transition={{ duration: 0.35, ease: 'easeInOut' }}
            drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.2} onDragEnd={(_, p) => { if (p.offset.x < -60) go(i + 1); else if (p.offset.x > 60) go(i - 1) }}>
            {slides[i]}
          </motion.div>
        </AnimatePresence>
      </div>
      {/* On phones people swipe or use the dots; arrows would cover the slide text. */}
      <Button variant="outline" size="icon-sm" aria-label="Previous slide" onClick={() => go(i - 1)} className="absolute left-3 top-1/2 hidden -translate-y-1/2 rounded-full opacity-90 sm:inline-flex"><ChevronLeft size={16} /></Button>
      <Button variant="outline" size="icon-sm" aria-label="Next slide" onClick={() => go(i + 1)} className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-full opacity-90 sm:inline-flex"><ChevronRight size={16} /></Button>
      <SlideDots className="absolute inset-x-0 bottom-1.5" light count={slides.length} index={i} onPick={go} label={(n) => `Go to slide ${n}`} />
    </div>
  )
}

/** Position dots for carousels and rotating quotes. Each dot is small, its button is 24px (WCAG 2.5.8). `light` is for use on images. */
export function SlideDots({ count, index, onPick, label = (n) => `Go to item ${n}`, light, className }) {
  return (
    <div role="group" aria-label="Choose item" className={cn('flex justify-center', className)}>
      {Array.from({ length: count }, (_, n) => (
        <button key={n} type="button" aria-label={label(n + 1)} aria-current={n === index} onClick={() => onPick(n)} className="group/dot flex h-6 min-w-6 items-center justify-center rounded-full">
          <span className={cn('h-2 rounded-full transition-all', n === index ? 'w-6' : 'w-2', light ? (n === index ? 'bg-[#ffffff]' : 'bg-[#ffffff]/60 group-hover/dot:bg-[#ffffff]/90') : n === index ? 'bg-brand-600' : 'bg-slate-300 group-hover/dot:bg-slate-400')} />
        </button>
      ))}
    </div>
  )
}

/* ───────── Toasts ───────── */
const ToastCtx = createContext(() => {})
export const useToast = () => useContext(ToastCtx)
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef({})
  const dismiss = useCallback((id) => { clearTimeout(timers.current[id]); setToasts((t) => t.filter((x) => x.id !== id)) }, [])
  const push = useCallback((t) => {
    const id = Math.random().toString(36).slice(2)
    setToasts((p) => [...p.slice(-3), { id, variant: 'info', duration: 4500, ...t }])
    const d = t.duration ?? 4500
    if (d > 0) timers.current[id] = setTimeout(() => dismiss(id), d)
    return id
  }, [dismiss])
  const icons = { success: Check, error: X, warning: AlertTriangle, info: Check }
  const tone = { success: 'bg-success-600', error: 'bg-danger-600', warning: 'bg-warning-600', info: 'bg-brand-600' }
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div aria-live="polite" role="region" aria-label="Notifications" className="pointer-events-none fixed bottom-4 right-4 z-[200] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => { const I = icons[t.variant]; return (
            <motion.div key={t.id} layout initial={{ opacity: 0, x: 40, scale: 0.95 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: 40 }} className="pointer-events-auto flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-lg">
              <span className={cn('mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white', tone[t.variant])}><I size={12} strokeWidth={3} /></span>
              <div className="min-w-0 flex-1 text-sm"><p className="font-semibold text-slate-900">{t.title}</p>{t.description && <p className="mt-0.5 text-slate-500">{t.description}</p>}{t.action && <button type="button" className="mt-2 font-semibold text-brand-600 hover:underline" onClick={() => { t.action.onClick?.(); dismiss(t.id) }}>{t.action.label}</button>}</div>
              <button type="button" aria-label="Dismiss notification" onClick={() => dismiss(t.id)} className="rounded p-0.5 text-slate-400 hover:text-slate-700"><X size={16} /></button>
            </motion.div>) })}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  )
}

/* ───────── Scroll area with fade shadows ───────── */
export function ScrollArea({ children, className, orientation = 'vertical', label = 'Scrollable content' }) {
  return (
    <div tabIndex={0} role="region" aria-label={label} className={cn('scroll-thin rounded-lg focus-visible:outline-2', orientation === 'vertical' ? 'overflow-y-auto' : 'overflow-x-auto', className)}>{children}</div>
  )
}

/* ───────── Menu (shared by Dropdown, Context, Menubar) ───────── */
export function MenuItems({ items, onClose, className }) {
  const ref = useRef()
  useEffect(() => { ref.current?.querySelector('[role^="menuitem"]:not([disabled])')?.focus({ preventScroll: true }) }, [])
  const onKey = (e) => {
    const els = [...ref.current.querySelectorAll('[role^="menuitem"]:not([disabled])')]
    const i = els.indexOf(document.activeElement)
    if (e.key === 'ArrowDown') { e.preventDefault(); els[(i + 1) % els.length]?.focus() }
    else if (e.key === 'ArrowUp') { e.preventDefault(); els[(i - 1 + els.length) % els.length]?.focus() }
    else if (e.key === 'Home') { e.preventDefault(); els[0]?.focus() }
    else if (e.key === 'End') { e.preventDefault(); els[els.length - 1]?.focus() }
    else if (e.key === 'Tab') onClose?.()
  }
  return (
    <div ref={ref} role="menu" onKeyDown={onKey} className={cn('flex min-w-52 flex-col gap-0.5 rounded-lg border border-slate-200 bg-white p-1 shadow-lg', className)}>
      {items.map((it, i) => {
        if (it.separator) return <div key={i} role="separator" className="-mx-1 my-1 h-px bg-slate-200" />
        if (it.label && !it.onSelect && !it.checked && !it.disabled && it.heading) return <div key={i} className="px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">{it.label}</div>
        const Icon = it.icon
        return (
          <button key={i} role={it.checked !== undefined ? 'menuitemcheckbox' : 'menuitem'} aria-checked={it.checked} disabled={it.disabled} type="button"
            onClick={() => { it.onSelect?.(); onClose?.() }} onMouseEnter={(e) => !it.disabled && e.currentTarget.focus({ preventScroll: true })}
            className={cn('flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm font-medium focus:bg-slate-100 focus:outline-none disabled:cursor-not-allowed disabled:opacity-40', it.destructive ? 'text-danger-600 focus:bg-danger-50' : 'text-slate-700 hover:bg-slate-100')}>
            {it.checked !== undefined ? <Check size={16} className={cn(!it.checked && 'opacity-0')} aria-hidden /> : Icon && <Icon size={16} className="shrink-0 text-slate-500" aria-hidden />}
            <span className="flex-1">{it.label}</span>
            {it.shortcut && <span className="text-xs text-slate-500">{it.shortcut}</span>}
          </button>
        )
      })}
    </div>
  )
}

export function DropdownMenu({ trigger, items, align = 'start', label }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(); const id = useId(); const client = useIsClient()
  const place = usePopup(ref, open, { align })
  const close = () => { setOpen(false); ref.current?.querySelector('[aria-haspopup]')?.focus() }
  useOutside([ref, place.ref], () => setOpen(false), open)
  return (
    <div ref={ref} className="relative inline-block">
      {/* label names an icon-only trigger; a trigger with visible text keeps its own name (WCAG 2.5.3). */}
      <span className="inline-flex">{triggerWith(trigger, { 'aria-haspopup': 'menu', 'aria-expanded': open, 'aria-controls': open ? id : undefined, ...(label && !trigger?.props?.['aria-label'] && typeof trigger?.props?.children !== 'string' ? { 'aria-label': label } : {}), onClick: () => setOpen(!open), onKeyDown: (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true) } } })}</span>
      {/* portalled, so a table or card around the trigger never clips the menu */}
      {client && createPortal(<AnimatePresence>
        {open && <motion.div data-popup ref={place.ref} style={place.style} id={id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }} className="z-[300]" onKeyDown={(e) => { if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); close() } }}><MenuItems items={items} onClose={close} /></motion.div>}
      </AnimatePresence>, document.body)}
    </div>
  )
}

export function ContextMenu({ items, children, className }) {
  const [pos, setPos] = useState(null)
  const ref = useRef()
  // Safari on iPhone sends no contextmenu event, so a long press is timed here. `held` stops the tap that follows from closing the menu.
  const press = useRef(0), held = useRef(false)
  useOutside(ref, () => setPos(null), !!pos); useEscape(() => setPos(null), !!pos)
  const show = (x, y) => setPos({ x: Math.max(8, Math.min(x, window.innerWidth - 230)), y: Math.max(8, Math.min(y, window.innerHeight - items.length * 36 - 20)) })
  const cancel = () => clearTimeout(press.current)
  useEffect(() => () => clearTimeout(press.current), [])
  return (
    <div className={cn('[-webkit-touch-callout:none] pointer-coarse:select-none', className)} onContextMenu={(e) => { e.preventDefault(); cancel(); show(e.clientX, e.clientY) }}
      onTouchStart={(e) => { cancel(); held.current = false; if (pos) return; const t = e.touches[0]; press.current = setTimeout(() => { held.current = true; show(t.clientX, t.clientY) }, 500) }}
      onTouchMove={cancel} onTouchCancel={cancel} onTouchEnd={(e) => { cancel(); if (held.current) { held.current = false; e.preventDefault() } }}>
      {children}
      {pos && createPortal(<div ref={ref} style={{ left: pos.x, top: pos.y }} className="fixed z-[150]"><MenuItems items={items} onClose={() => setPos(null)} /></div>, document.body)}
    </div>
  )
}
