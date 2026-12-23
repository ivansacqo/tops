export interface Theme {
  name: string
  dark: boolean
  /** Page, panel, key and text colours, then the colour of the player at the board. */
  page: string
  panel: string
  key: string
  ink: string
  accent: string
}

export const THEMES = {
  ploca: { name: 'Ploča', dark: true, page: '#0C2A22', panel: '#143B30', key: '#1D4C3F', ink: '#F4EAD0', accent: '#D8362F' },
} satisfies Record<string, Theme>

const channel = (value: number) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
export function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((at) => channel(parseInt(hex.slice(at, at + 2), 16) / 255))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}
/** White or near-black, whichever reads better on the colour. */
export const inkOn = (hex: string) => (contrast(hex, '#FFFFFF') >= contrast(hex, '#101512') ? '#FFFFFF' : '#101512')

export function applyTheme(theme: Theme) {
  const root = document.documentElement
  root.classList.toggle('dark', theme.dark)
  root.style.colorScheme = theme.dark ? 'dark' : 'light'
  const colours = { page: theme.page, panel: theme.panel, key: theme.key, ink: theme.ink, accent: theme.accent, 'accent-ink': inkOn(theme.accent) }
  for (const [name, value] of Object.entries(colours)) root.style.setProperty(`--${name}`, value)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.page)
}
