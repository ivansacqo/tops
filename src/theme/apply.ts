import { colourSystemBars } from '@/platform'
import { THEMES, themeColours, type ThemeId } from './themes'

export function applyTheme(id: ThemeId, ownAccent?: string) {
  const theme = THEMES[id]
  const root = document.documentElement
  root.classList.toggle('dark', theme.dark)
  root.style.colorScheme = theme.dark ? 'dark' : 'light'
  root.style.background = theme.page
  root.style.setProperty('--press', theme.dark ? '1.4' : '0.88')
  for (const [name, value] of Object.entries(themeColours(theme, ownAccent))) root.style.setProperty(`--${name}`, value)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.page)
  colourSystemBars(theme.dark, theme.page)
  // Read by app/index.html before the app loads, so a light theme does not flash dark.
  localStorage.setItem('tops-page', theme.page)
}
