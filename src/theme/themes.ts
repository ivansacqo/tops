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
  noc: { name: 'Noć', dark: true, page: '#0D1830', panel: '#172544', key: '#22335A', ink: '#EAF0FC', accent: '#F5A623' },
  bordo: { name: 'Bordo', dark: true, page: '#2A0E17', panel: '#3E1824', key: '#542434', ink: '#F8E6E1', accent: '#E0B04C' },
  grafit: { name: 'Grafit', dark: true, page: '#1B1D20', panel: '#2A2D31', key: '#3A3E44', ink: '#F1F2F3', accent: '#2F7FE0' },
  sisal: { name: 'Sisal', dark: false, page: '#DDD0AE', panel: '#EFE6CC', key: '#FBF6E6', ink: '#23291F', accent: '#0F6B4A' },
  led: { name: 'Led', dark: false, page: '#D3DEE8', panel: '#E8EFF5', key: '#FFFFFF', ink: '#13212E', accent: '#C2272D' },
} satisfies Record<string, Theme>
export type ThemeId = keyof typeof THEMES

const rgb = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))
export const toHex = (channels: number[]) => `#${channels.map((value) => Math.round(value).toString(16).padStart(2, '0')).join('')}`.toUpperCase()
const channel = (value: number) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)

export function luminance(hex: string) {
  const [r, g, b] = rgb(hex).map((value) => channel(value / 255))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}
export function mix(a: string, b: string, share: number) {
  const other = rgb(b)
  return toHex(rgb(a).map((value, i) => value + (other[i] - value) * share))
}
/** White or black, whichever reads better on the colour: at least 4.5 to 1 on any of them. */
export const inkOn = (hex: string) => (contrast(hex, '#FFFFFF') >= contrast(hex, '#000000') ? '#FFFFFF' : '#000000')

/** The chosen colour, moved just far enough from the panel that the player at the board stands out. */
export function standOut(accent: string, theme: Theme) {
  const towards = theme.dark ? '#FFFFFF' : '#000000'
  let colour = accent
  for (let share = 0.05; contrast(colour, theme.panel) < 1.8 && share <= 1; share += 0.05) colour = mix(accent, towards, share)
  return colour
}

export function themeColours(theme: Theme, ownAccent?: string) {
  const accent = standOut(ownAccent ?? theme.accent, theme)
  const accentInk = inkOn(accent)
  return {
    page: theme.page, panel: theme.panel, key: theme.key, ink: theme.ink, accent, 'accent-ink': accentInk,
    /** Fields on the accent. Moves away from its ink, so what is written there only gets clearer. */
    'accent-soft': mix(accent, accentInk === '#FFFFFF' ? '#000000' : '#FFFFFF', 0.28),
  }
}

export function applyTheme(id: ThemeId, ownAccent?: string) {
  const theme = THEMES[id]
  const root = document.documentElement
  root.classList.toggle('dark', theme.dark)
  root.style.colorScheme = theme.dark ? 'dark' : 'light'
  root.style.background = theme.page
  root.style.setProperty('--press', theme.dark ? '1.4' : '0.88')
  for (const [name, value] of Object.entries(themeColours(theme, ownAccent))) root.style.setProperty(`--${name}`, value)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.page)
  // Read by app/index.html before the app loads, so a light theme does not flash dark.
  localStorage.setItem('tops-page', theme.page)
}
