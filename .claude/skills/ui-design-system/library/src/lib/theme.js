import { useEffect, useState, useCallback } from 'react'

const KEY = 'ui-theme'
const media = () => window.matchMedia('(prefers-color-scheme: dark)')

/** Resolved theme currently applied to <html>. */
export const currentTheme = () => (document.documentElement.classList.contains('dark') ? 'dark' : 'light')
function apply(t) {
  document.documentElement.classList.toggle('dark', t === 'dark')
  document.documentElement.style.colorScheme = t
}
export function initTheme() {
  let t
  try { t = localStorage.getItem(KEY) } catch { /* storage blocked */ }
  apply(t === 'dark' || t === 'light' ? t : media().matches ? 'dark' : 'light')
}

/** [theme, setTheme, toggle]: persists the choice and follows the OS until the user picks one. */
export function useTheme() {
  const [theme, setThemeState] = useState(currentTheme)
  const setTheme = useCallback((t) => {
    apply(t); setThemeState(t)
    try { localStorage.setItem(KEY, t) } catch { /* ignore */ }
  }, [])
  useEffect(() => {
    const m = media()
    const h = (e) => { let saved; try { saved = localStorage.getItem(KEY) } catch { /* ignore */ } if (!saved) { apply(e.matches ? 'dark' : 'light'); setThemeState(e.matches ? 'dark' : 'light') } }
    m.addEventListener('change', h)
    return () => m.removeEventListener('change', h)
  }, [])
  return [theme, setTheme, () => setTheme(theme === 'dark' ? 'light' : 'dark')]
}
