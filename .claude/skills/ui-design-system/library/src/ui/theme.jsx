import { Moon, Sun } from 'lucide-react'
import { Button } from './base.jsx'
import { useTheme } from '../lib/theme.js'
import { cn } from '../lib/cn.js'
import { radioKeys } from '../lib/hooks.js'

/** Icon button that flips between light and dark mode. */
export function ThemeToggle({ className, variant = 'ghost' }) {
  const [theme, , toggle] = useTheme()
  const dark = theme === 'dark'
  return (
    <Button variant={variant} size="icon" className={className} onClick={toggle} aria-label="Dark mode" aria-pressed={dark}>
      {dark ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
    </Button>
  )
}

/** Segmented Light / Dark control used on the design-system page. */
export function ThemeSwitch() {
  const [theme, setTheme] = useTheme()
  return (
    <div role="radiogroup" aria-label="Color theme" onKeyDown={radioKeys} className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 shadow-xs">
      {[['light', 'Light', Sun], ['dark', 'Dark', Moon]].map(([v, l, I]) => (
        <button key={v} type="button" role="radio" aria-checked={theme === v} tabIndex={theme === v ? 0 : -1} onClick={() => setTheme(v)}
          className={cn('inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors', theme === v ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100')}>
          <I size={16} aria-hidden />{l}
        </button>
      ))}
    </div>
  )
}
