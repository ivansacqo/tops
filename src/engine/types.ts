/** 1 to 20, 25 for the bull, 0 for a miss. */
export type Segment = number
export type Multiplier = 1 | 2 | 3
export interface Dart {
  segment: Segment
  multiplier: Multiplier
}
/** How a leg has to be opened or closed. */
export type Rule = 'single' | 'double' | 'master'

export const MISS: Dart = { segment: 0, multiplier: 1 }
export const dartValue = (dart: Dart) => dart.segment * dart.multiplier

export function dartLabel({ segment, multiplier }: Dart) {
  if (segment === 0) return '–'
  if (segment === 25) return multiplier === 2 ? 'Bull' : '25'
  return ['', '', 'D', 'T'][multiplier] + segment
}

/** Whether a dart may open or close a leg under the rule. */
export function satisfies({ segment, multiplier }: Dart, rule: Rule) {
  if (segment === 0) return false
  return rule === 'single' || multiplier === 2 || (rule === 'master' && multiplier === 3)
}
