import type { Dart, Multiplier } from './types'

/** Reads darts the way players write them: "T20 D16 25 Bull –". Used by tests only. */
export const d = (text: string): Dart => {
  if (text === '–') return { segment: 0, multiplier: 1 }
  if (text === 'Bull') return { segment: 25, multiplier: 2 }
  return { segment: Number(text.replace(/[DT]/, '')), multiplier: ({ D: 2, T: 3 }[text[0]] ?? 1) as Multiplier }
}
export const ds = (text: string) => (text ? text.split(' ').map(d) : [])
