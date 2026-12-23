import { describe, expect, it } from 'vitest'
import { contrast, inkOn, THEMES, themeColours, toHex } from './themes'

describe('themes', () => {
  it.each(Object.entries(THEMES))('%s keeps its text readable', (_, theme) => {
    for (const surface of [theme.page, theme.panel, theme.key]) expect(contrast(theme.ink, surface)).toBeGreaterThan(7)
  })
  it('keeps any club colour readable and apart from the panel, in every theme', () => {
    const steps = [0, 51, 102, 153, 204, 255]
    for (const theme of Object.values(THEMES)) for (const r of steps) for (const g of steps) for (const b of steps) {
      const colours = themeColours(theme, toHex([r, g, b]))
      expect(contrast(colours.accent, colours['accent-ink'])).toBeGreaterThanOrEqual(4.5)
      expect(contrast(colours['accent-soft'], colours['accent-ink'])).toBeGreaterThanOrEqual(4.5)
      expect(contrast(colours.accent, theme.panel)).toBeGreaterThanOrEqual(1.8)
    }
  })
  it('leaves a colour alone when it already stands out', () => {
    expect(themeColours(THEMES.ploca, '#F5A623').accent).toBe('#F5A623')
    expect(inkOn('#F5A623')).toBe('#000000')
  })
})
