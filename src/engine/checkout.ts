import { dartValue, satisfies, type Dart, type Multiplier, type Rule } from './types'

const SCORING: Dart[] = []
for (let segment = 1; segment <= 20; segment++) {
  for (const multiplier of [1, 2, 3] as Multiplier[]) SCORING.push({ segment, multiplier })
}
SCORING.push({ segment: 25, multiplier: 1 }, { segment: 25, multiplier: 2 })

// Biggest first, so equal routes read the way players say them: T20 T19, not T19 T20.
SCORING.sort((a, b) => dartValue(b) - dartValue(a))

const DARTS_BY_VALUE = new Map<number, Dart[]>()
for (const dart of SCORING) {
  const value = dartValue(dart)
  DARTS_BY_VALUE.set(value, [...(DARTS_BY_VALUE.get(value) ?? []), dart])
}

/** Doubles players like to leave, best first: they halve well after a narrow miss. */
const DOUBLE_ORDER = [20, 16, 8, 18, 12, 10, 4, 6, 14, 2, 1, 19, 17, 15, 13, 11, 9, 7, 5, 3]

function setupCost({ segment, multiplier }: Dart) {
  if (segment === 25) return multiplier === 2 ? 5 : 2.5
  if (multiplier === 1) return 1 + (20 - segment) * 0.01
  if (multiplier === 3) return 3 + (20 - segment) * 0.15
  return 4.5 + (20 - segment) * 0.05
}

function finishCost(dart: Dart, rule: Rule) {
  if (dart.segment === 25) return dart.multiplier === 2 ? 4.5 : 2.5
  if (rule === 'single' || dart.multiplier !== 2) return setupCost(dart)
  return 1.2 + DOUBLE_ORDER.indexOf(dart.segment) * 0.15
}

const DART_COST = 1.6
const cache = new Map<string, Dart[] | null>()

/**
 * The route a player would normally be told to throw, or null when the score cannot be closed
 * with the darts in hand. `opening` is the in-rule of a player who still has to open.
 */
export function suggestCheckout(score: number, out: Rule, darts = 3, opening: Rule = 'single'): Dart[] | null {
  if (score <= 0 || score > 60 * darts) return null
  const key = `${score}|${out}|${darts}|${opening}`
  const known = cache.get(key)
  if (known !== undefined) return known

  let best: Dart[] | null = null
  let bestCost = Infinity
  const walk = (left: number, path: Dart[], cost: number) => {
    const first = path.length === 0
    for (const dart of DARTS_BY_VALUE.get(left) ?? []) {
      if (!satisfies(dart, out) || (first && !satisfies(dart, opening))) continue
      const total = cost + DART_COST + finishCost(dart, out)
      if (total < bestCost - 1e-9) {
        bestCost = total
        best = [...path, dart]
      }
    }
    if (path.length + 1 >= darts) return
    for (const dart of SCORING) {
      if (dartValue(dart) >= left || (first && !satisfies(dart, opening))) continue
      const next = cost + DART_COST + setupCost(dart)
      if (next < bestCost) walk(left - dartValue(dart), [...path, dart], next)
    }
  }
  walk(score, [], 0)
  cache.set(key, best)
  return best
}

/** The fewest darts that close the score, or null when three are not enough. */
export function minDartsToFinish(score: number, out: Rule, opening: Rule = 'single') {
  for (const darts of [1, 2, 3]) if (suggestCheckout(score, out, darts, opening)) return darts
  return null
}

const totalsCache = new Map<Rule, Set<number>>()

/** Every total three darts can score, for a player who still opens under `opening`. */
export function possibleTotals(opening: Rule = 'single') {
  const known = totalsCache.get(opening)
  if (known) return known
  const values = [0, ...SCORING.map(dartValue)]
  const totals = new Set([0])
  for (const first of SCORING) {
    if (!satisfies(first, opening)) continue
    for (const second of values) for (const third of values) totals.add(dartValue(first) + second + third)
  }
  totalsCache.set(opening, totals)
  return totals
}
