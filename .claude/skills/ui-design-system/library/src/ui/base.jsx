import { useState, useId, useRef, useEffect, useLayoutEffect, cloneElement } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2, Inbox, Check } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { useIsClient } from '../lib/hooks.js'

/* ───────── Spinner ───────── */
export function Spinner({ size = 16, className, label = 'Loading' }) {
  return <Loader2 role="status" aria-label={label} size={size} className={cn('animate-spin', className)} />
}

/* ───────── Button ───────── */
const btnVariants = {
  primary: 'bg-brand-600 text-white shadow-xs hover:bg-brand-700 active:bg-brand-800',
  secondary: 'bg-slate-100 text-slate-900 hover:bg-slate-200 active:bg-slate-300',
  outline: 'border border-slate-300 bg-white text-slate-800 shadow-xs hover:bg-slate-50 active:bg-slate-100',
  ghost: 'text-slate-700 hover:bg-slate-100 active:bg-slate-200',
  destructive: 'bg-danger-600 text-white shadow-xs hover:bg-danger-700 active:bg-red-800',
  success: 'bg-success-600 text-white shadow-xs hover:bg-success-700 active:bg-emerald-800',
  link: 'text-brand-600 underline-offset-4 hover:underline px-0 h-auto',
  dark: 'bg-slate-900 text-white hover:bg-slate-800 active:bg-slate-950',
}
const btnSizes = {
  sm: 'h-8 gap-1.5 px-3 text-sm',
  md: 'h-10 gap-2 px-4 text-sm',
  lg: 'h-11 gap-2 px-6 text-base',
  icon: 'h-10 w-10',
  'icon-sm': 'h-8 w-8',
}
export function Button({ variant = 'primary', size = 'md', loading, disabled, leftIcon: L, rightIcon: R, className, children, as: As = 'button', type, ...p }) {
  const isDisabled = disabled || loading
  return (
    <As
      type={As === 'button' ? type || 'button' : undefined}
      disabled={As === 'button' ? isDisabled : undefined}
      aria-disabled={isDisabled || undefined}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-md font-medium transition-colors duration-150 select-none',
        'disabled:pointer-events-none disabled:opacity-50',
        btnVariants[variant], btnSizes[size], isDisabled && 'pointer-events-none opacity-50', className
      )}
      {...p}
    >
      {loading ? <Spinner /> : L && <L size={size === 'sm' ? 14 : 16} aria-hidden />}
      {children}
      {!loading && R && <R size={size === 'sm' ? 14 : 16} aria-hidden />}
    </As>
  )
}

export function ButtonGroup({ children, className, label }) {
  return (
    <div role="group" aria-label={label} className={cn('inline-flex shadow-xs rounded-md [&>*]:rounded-none [&>*:first-child]:rounded-l-md [&>*:last-child]:rounded-r-md [&>*:not(:first-child)]:-ml-px [&>*]:shadow-none focus-within:[&>*:focus-visible]:z-10', className)}>
      {children}
    </div>
  )
}

/* ───────── Badge ───────── */
const badgeVariants = {
  neutral: 'bg-slate-100 text-slate-700 ring-slate-200',
  brand: 'bg-brand-50 text-brand-700 ring-brand-200',
  success: 'bg-success-50 text-success-700 ring-emerald-200',
  warning: 'bg-warning-50 text-warning-700 ring-amber-200',
  danger: 'bg-danger-50 text-danger-700 ring-red-200',
  solid: 'bg-brand-600 text-white ring-brand-600',
  outline: 'bg-white text-slate-700 ring-slate-300',
}
export function Badge({ variant = 'neutral', dot, className, children }) {
  const dotColor = { success: 'bg-success-600', warning: 'bg-warning-600', danger: 'bg-danger-600', brand: 'bg-brand-600' }[variant] || 'bg-slate-500'
  return (
    <span className={cn('inline-flex h-6 w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-medium ring-1 ring-inset', badgeVariants[variant], className)}>
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dotColor)} aria-hidden />}
      {children}
    </span>
  )
}

/* ───────── Avatar ───────── */
const avSizes = { xs: 'h-6 w-6 text-[10px]', sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-12 w-12 text-base', xl: 'h-16 w-16 text-lg', '2xl': 'h-24 w-24 text-3xl' }
const avColors = ['bg-brand-100 text-brand-700', 'bg-emerald-100 text-emerald-700', 'bg-amber-100 text-amber-700', 'bg-rose-100 text-rose-700', 'bg-sky-100 text-sky-700', 'bg-violet-100 text-violet-700']
export function Avatar({ name = 'User', src, size = 'md', status, className }) {
  const [err, setErr] = useState(false)
  const initials = name.split(' ').map((s) => s[0]).slice(0, 2).join('').toUpperCase()
  const color = avColors[(name.charCodeAt(0) + name.length) % avColors.length]
  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      <span className={cn('inline-flex items-center justify-center overflow-hidden rounded-full font-semibold', avSizes[size], color)} role="img" aria-label={name}>
        {src && !err ? <img src={src} alt="" onError={() => setErr(true)} className="h-full w-full object-cover" /> : <span aria-hidden data-initials={initials} className="before:content-[attr(data-initials)]" />}
      </span>
      {status && <Tooltip content={status[0].toUpperCase() + status.slice(1)} className={cn('absolute', size === '2xl' ? 'bottom-1 right-1' : 'bottom-0 right-0')}><span role="img" aria-label={status} className={cn('rounded-full ring-2 ring-white', size === '2xl' ? 'h-4 w-4 ring-[3px]' : 'h-2.5 w-2.5', { online: 'bg-success-600', away: 'bg-warning-600', busy: 'bg-danger-600', offline: 'bg-slate-400' }[status])} /></Tooltip>}
    </span>
  )
}
export function AvatarGroup({ names, max = 4, size = 'sm' }) {
  return (
    <div className="flex -space-x-1">
      {names.slice(0, max).map((n) => <Avatar key={n} name={n} size={size} className="ring-2 ring-white rounded-full" />)}
      {names.length > max && <span className={cn('inline-flex items-center justify-center rounded-full bg-slate-100 font-medium text-slate-600 ring-2 ring-white', avSizes[size])}>+{names.length - max}</span>}
    </div>
  )
}

/* ───────── Card ───────── */
export function Card({ className, children, interactive, as: As = 'div', ...p }) {
  return <As className={cn('min-w-0 rounded-xl border border-slate-200 bg-white shadow-xs', interactive && 'transition-shadow hover:shadow-md', className)} {...p}>{children}</As>
}
export const CardHeader = ({ className, children }) => <div className={cn('flex items-start justify-between gap-4 p-5 pb-0', className)}>{children}</div>
export const CardTitle = ({ className, children }) => <h3 className={cn('text-base font-semibold text-slate-900', className)}>{children}</h3>
export const CardDescription = ({ className, children }) => <p className={cn('mt-1 text-sm text-slate-500', className)}>{children}</p>
export const CardContent = ({ className, children }) => <div className={cn('p-5', className)}>{children}</div>
export const CardFooter = ({ className, children }) => <div className={cn('flex items-center gap-3 border-t border-slate-100 px-5 py-4', className)}>{children}</div>

/* ───────── Separator ───────── */
export function Separator({ orientation = 'horizontal', label, className }) {
  if (label) return (
    <div role="separator" className={cn('flex items-center gap-3 text-xs font-medium uppercase tracking-wide text-slate-500', className)}>
      <span className="h-px flex-1 bg-slate-200" />{label}<span className="h-px flex-1 bg-slate-200" />
    </div>
  )
  return <div role="separator" aria-orientation={orientation} className={cn('shrink-0 bg-slate-200', orientation === 'horizontal' ? 'h-px w-full' : 'h-full w-px self-stretch', className)} />
}

/* ───────── Skeleton ───────── */
export const Skeleton = ({ className }) => <div aria-hidden className={cn('animate-pulse rounded-md bg-slate-200/80', className)} />

/* ───────── Progress ───────── */
export function Progress({ value = 0, tone = 'brand', label, showValue, className, size = 'md' }) {
  const color = { brand: 'bg-brand-600', success: 'bg-success-600', warning: 'bg-warning-600', danger: 'bg-danger-600' }[tone]
  return (
    <div className={className}>
      {(label || showValue) && <div className="mb-1.5 flex justify-between text-sm"><span className="font-medium text-slate-700">{label}</span>{showValue && <span className="text-slate-500">{Math.round(value)}%</span>}</div>}
      <div role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} aria-label={label || 'Progress'} className={cn('w-full overflow-hidden rounded-full bg-slate-200', size === 'sm' ? 'h-1.5' : 'h-2.5')}>
        <motion.div className={cn('h-full rounded-full', color)} initial={false} animate={{ width: `${value}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
      </div>
    </div>
  )
}
export function CircularProgress({ value = 0, size = 72, stroke = 7, label = 'Progress', children }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }} role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <svg aria-hidden="true" width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--chart-track)" strokeWidth={stroke} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-brand-600)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} initial={false} animate={{ strokeDashoffset: c * (1 - value / 100) }} />
      </svg>
      <span className="absolute text-sm font-semibold text-slate-900">{children ?? `${value}%`}</span>
    </div>
  )
}

/* ───────── Tooltip ───────── */
/** Hover/focus hint; use it instead of the browser's `title` tooltip. Portalled, so scrolling or overflow-hidden parents never clip it; flips when its side has no room. Shows nothing without `content`. */
export function Tooltip({ content, children, side = 'top', className }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ left: 0, top: 0 })
  const id = useId(); const ref = useRef(); const tip = useRef(); const client = useIsClient()
  const show = open && !!content
  useLayoutEffect(() => {
    if (!show || !tip.current) return
    const r = ref.current.getBoundingClientRect(), w = tip.current.offsetWidth, h = tip.current.offsetHeight, gap = 8, pad = 4
    const vw = document.documentElement.clientWidth, vh = window.innerHeight
    const room = { top: r.top - gap - h >= pad, bottom: r.bottom + gap + h <= vh - pad, left: r.left - gap - w >= pad, right: r.right + gap + w <= vw - pad }
    const other = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }[side]
    const s = !room[side] && room[other] ? other : side
    const left = s === 'left' ? r.left - gap - w : s === 'right' ? r.right + gap : r.left + (r.width - w) / 2
    const top = s === 'top' ? r.top - gap - h : s === 'bottom' ? r.bottom + gap : r.top + (r.height - h) / 2
    setPos({ left: Math.max(pad, Math.min(left, vw - w - pad)), top })
  }, [show, content, side])
  useEffect(() => {
    if (!show) return
    const hide = () => setOpen(false)
    window.addEventListener('scroll', hide, true)
    return () => window.removeEventListener('scroll', hide, true)
  }, [show])
  return (
    <span ref={ref} className={cn('relative inline-flex', className)} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      {cloneElement(children, { 'aria-describedby': show && children.props['aria-label'] !== content ? id : undefined })}
      {client && createPortal(
        <AnimatePresence>
          {show && (
            <motion.span ref={tip} id={id} role="tooltip" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }} style={{ position: 'fixed', ...pos }}
              className="pointer-events-none z-[400] w-max max-w-xs rounded-md bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white shadow-lg">
              {content}
            </motion.span>
          )}
        </AnimatePresence>, document.body)}
    </span>
  )
}

/* ───────── Kbd ───────── */
export const Kbd = ({ children, className }) => <kbd className={cn('inline-flex h-6 min-w-6 items-center justify-center rounded border border-b-2 border-slate-300 bg-slate-50 px-1.5 font-mono text-xs font-medium text-slate-600', className)}>{children}</kbd>

/* ───────── Aspect ratio ───────── */
export const AspectRatio = ({ ratio = 16 / 9, children, className }) => <div className={cn('relative w-full overflow-hidden rounded-lg', className)} style={{ aspectRatio: ratio }}>{children}</div>

/* ───────── Item (list row) ───────── */
export function Item({ icon: Icon, avatar, title, description, meta, action, onClick, className, selected }) {
  const As = onClick ? 'button' : 'div'
  return (
    <As onClick={onClick} type={onClick ? 'button' : undefined} className={cn('flex w-full items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 text-left', onClick && 'transition-colors hover:bg-slate-50', selected && 'border-brand-300 bg-brand-50/50', className)}>
      {Icon && <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><Icon size={20} aria-hidden /></span>}
      {avatar && <Avatar name={avatar} />}
      <span className="min-w-0 flex-1"><span className="line-clamp-2 break-words text-sm font-medium text-slate-900">{title}</span>{description && <span className="line-clamp-2 break-words text-sm text-slate-500">{description}</span>}</span>
      {meta && <span className="shrink-0 text-xs text-slate-500">{meta}</span>}
      {action}
    </As>
  )
}

/* ───────── Marker (highlight / status marker) ───────── */
export const Marker = ({ children, tone = 'yellow', className }) => (
  <mark className={cn('rounded px-1 py-0.5 font-medium text-slate-900', { yellow: 'bg-yellow-200/80', brand: 'bg-brand-100', green: 'bg-emerald-100', pink: 'bg-pink-100' }[tone], className)}>{children}</mark>
)
export const MarkerDot = ({ tone = 'brand', pulse, children }) => (
  <span className="inline-flex items-center gap-2 text-sm text-slate-700">
    <span className="relative flex h-2.5 w-2.5">
      {pulse && <span className={cn('absolute inline-flex h-full w-full animate-ping rounded-full opacity-60', { brand: 'bg-brand-500', success: 'bg-emerald-500', danger: 'bg-red-500', warning: 'bg-amber-500' }[tone])} />}
      <span className={cn('relative inline-flex h-2.5 w-2.5 rounded-full', { brand: 'bg-brand-600', success: 'bg-success-600', danger: 'bg-danger-600', warning: 'bg-warning-600' }[tone])} />
    </span>{children}
  </span>
)

/* ───────── Empty state ───────── */
export function EmptyState({ icon: Icon = Inbox, title, description, action, className, compact }) {
  return (
    <div className={cn('flex flex-col items-center justify-center text-center', compact ? 'p-6' : 'p-10', className)}>
      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500"><Icon size={24} aria-hidden /></span>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

/* ───────── Placeholder image (gradient art, no network) ───────── */
const grads = [
  'from-indigo-400 via-violet-400 to-fuchsia-400', 'from-sky-400 via-cyan-400 to-emerald-300', 'from-amber-300 via-orange-400 to-rose-400',
  'from-emerald-400 via-teal-400 to-sky-400', 'from-rose-400 via-pink-400 to-violet-400', 'from-[#64748b] via-[#475569] to-[#1e293b]',
]
export function Placeholder({ i = 0, icon: Icon, className, label, text }) {
  return (
    <div role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={cn('flex h-full w-full items-center justify-center bg-gradient-to-br text-white/90', grads[i % grads.length], className)}>
      {Icon && <Icon size={32} strokeWidth={1.5} />}{text && <span className="text-4xl font-semibold tracking-wide drop-shadow-sm">{text}</span>}
    </div>
  )
}

/* ───────── Stepper dots, check ───────── */
export const CheckCircle = ({ done }) => <span className={cn('flex h-5 w-5 items-center justify-center rounded-full', done ? 'bg-success-600 text-white' : 'border border-slate-300')}>{done && <Check size={12} />}</span>

/* ───────── Alert ───────── */
import { Info, CheckCircle2, AlertTriangle, XCircle, X } from 'lucide-react'
const alertCfg = {
  info: { icon: Info, cls: 'border-sky-200 bg-sky-50 text-sky-900', ic: 'text-sky-600' },
  success: { icon: CheckCircle2, cls: 'border-emerald-200 bg-success-50 text-emerald-900', ic: 'text-success-600' },
  warning: { icon: AlertTriangle, cls: 'border-amber-200 bg-warning-50 text-amber-900', ic: 'text-warning-600' },
  error: { icon: XCircle, cls: 'border-red-200 bg-danger-50 text-red-900', ic: 'text-danger-600' },
}
export function Alert({ variant = 'info', title, children, onClose, className, action }) {
  const c = alertCfg[variant], I = c.icon
  return (
    <div role={variant === 'error' ? 'alert' : 'status'} className={cn('flex gap-3 rounded-lg border p-4', c.cls, className)}>
      <I size={20} className={cn('shrink-0', c.ic)} aria-hidden />
      <div className="min-w-0 flex-1 text-sm">{title && <p className="font-semibold">{title}</p>}{children && <div className={cn(title && 'mt-1', 'opacity-90')}>{children}</div>}{action && <div className="mt-3">{action}</div>}</div>
      {onClose && <button type="button" onClick={onClose} aria-label="Dismiss" className="-mr-1 -mt-0.5 h-6 w-6 shrink-0 rounded-md p-1 opacity-60 hover:opacity-100"><X size={16} /></button>}
    </div>
  )
}
