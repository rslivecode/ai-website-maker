import { useSyncExternalStore, useCallback } from 'react'

const KEY = 'ui-theme'
const media = () => window.matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set()

/** Resolved theme currently applied to <html> ('light' on the server, where there is no document). */
export const currentTheme = () => (typeof document !== 'undefined' && document.documentElement.classList.contains('dark') ? 'dark' : 'light')
function apply(t) {
  document.documentElement.classList.toggle('dark', t === 'dark')
  document.documentElement.style.colorScheme = t
  listeners.forEach((l) => l())
}
export function initTheme() {
  let t
  try { t = localStorage.getItem(KEY) } catch { /* storage blocked */ }
  apply(t === 'dark' || t === 'light' ? t : media().matches ? 'dark' : 'light')
}
function subscribe(cb) {
  listeners.add(cb)
  const m = media()
  const h = (e) => { let saved; try { saved = localStorage.getItem(KEY) } catch { /* ignore */ } if (!saved) apply(e.matches ? 'dark' : 'light') }
  m.addEventListener('change', h)
  return () => { listeners.delete(cb); m.removeEventListener('change', h) }
}

/** [theme, setTheme, toggle]: persists the choice and follows the OS until the user picks one.
 *  One store for the page, so every mounted toggle shows the same theme. Pre-rendered HTML hydrates as 'light', then React re-renders with the real theme (no hydration error). */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, currentTheme, () => 'light')
  const setTheme = useCallback((t) => {
    apply(t)
    try { localStorage.setItem(KEY, t) } catch { /* ignore */ }
  }, [])
  return [theme, setTheme, () => setTheme(theme === 'dark' ? 'light' : 'dark')]
}
