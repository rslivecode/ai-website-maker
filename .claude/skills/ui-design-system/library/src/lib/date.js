import { LOCALE } from './format.js'

export const DAY_MS = 86400000
export const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }
export const addMonths = (d, n) => new Date(d.getFullYear(), d.getMonth() + n, 1)
export const startOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1)
export const startOfWeek = (d) => addDays(startOfDay(d), -d.getDay())
export const sameDay = (a, b) => !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
export const sameMonth = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
export const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const fromIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const fmtShort = (d) => d?.toLocaleDateString(LOCALE, { month: 'short', day: 'numeric' })
export const fmtLong = (d) => d?.toLocaleDateString(LOCALE, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
export const monthLabel = (d) => d.toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' })
export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
/** 42 cells (6 weeks) for the month containing `d`. */
export const monthGrid = (d) => { const s = startOfWeek(startOfMonth(d)); return Array.from({ length: 42 }, (_, i) => addDays(s, i)) }
/** "14:30" -> "2:30 PM" */
export const fmtTime = (t) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}` }
export const toMinutes = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
