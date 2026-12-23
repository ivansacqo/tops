import { MISS, type Dart } from '@/engine/types'

/** Clockwise from the top. */
export const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5]
export const RINGS = { bull: 11, outerBull: 24, trebleIn: 92, trebleOut: 111, doubleIn: 152, doubleOut: 172 }

/** The field under a spot, measured from the middle of the board. */
export function fieldAt(x: number, y: number): Dart {
  const radius = Math.hypot(x, y)
  if (radius <= RINGS.bull) return { segment: 25, multiplier: 2 }
  if (radius <= RINGS.outerBull) return { segment: 25, multiplier: 1 }
  if (radius > RINGS.doubleOut) return MISS
  const degrees = (Math.atan2(x, -y) * 180) / Math.PI
  const segment = ORDER[Math.floor((degrees + 369) / 18) % 20]
  const within = (inner: number, outer: number) => radius > inner && radius <= outer
  return { segment, multiplier: within(RINGS.trebleIn, RINGS.trebleOut) ? 3 : within(RINGS.doubleIn, RINGS.doubleOut) ? 2 : 1 }
}
