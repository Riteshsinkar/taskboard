import { useState } from 'react'

type Theme = 'system' | 'light' | 'dark'
const KEY = 'taskboard-theme'

const read = (): Theme => {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'light' || v === 'dark' ? v : 'system'
  } catch {
    return 'system' // storage can be blocked (private mode, strict settings)
  }
}

const apply = (theme: Theme) => {
  if (theme === 'system') delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = theme
}

export default function ThemeSelect() {
  const [theme, setTheme] = useState<Theme>(read)

  const change = (next: Theme) => {
    setTheme(next)
    apply(next)
    try {
      if (next === 'system') localStorage.removeItem(KEY)
      else localStorage.setItem(KEY, next)
    } catch {
      /* ignore: the theme still applies for this visit */
    }
  }

  return (
    <select
      className="theme-select"
      aria-label="Theme"
      value={theme}
      onChange={(e) => change(e.target.value as Theme)}
    >
      <option value="system">System theme</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  )
}
