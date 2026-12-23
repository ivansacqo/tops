import { expect, it } from 'vitest'
import type { Match } from '@/storage/match'
import { DEFAULT_CONFIGS } from '@/storage/match'
import { playerSummary } from './stats'
import { ds } from './testing'

const base = { startedAt: 1, draft: [], entry: 'total' as const }
const x01 = (names: string[]): Match => ({
  ...base, game: 'x01', names, config: { start: 101, in: 'single', out: 'double', legs: 1, sets: 1 },
  visits: [{ kind: 'total', total: 61 }, ...(names.length > 1 ? [{ kind: 'total' as const, total: 100 - 1 }] : []), { kind: 'total', total: 40, closedWith: 1 }],
})
const cricket: Match = {
  ...base, game: 'cricket', names: ['Marko', 'Ivan'], config: { variant: 'standard', legs: 1 },
  visits: ['T20 T19 T18', '–', 'T17 T16 T15', '–', 'Bull 25'].map(ds),
}

it('sums a player over matches, whatever the seat or the case of the name', () => {
  const { x01: stats, games } = playerSummary([x01(['Ivan', 'Marko']), x01(['ivan', 'Marko']), cricket], 'Ivan')
  expect(stats).toMatchObject({ points: 202, darts: 8, highFinish: 40, bestLeg: 4 })
  expect(stats!.tons).toEqual({ 60: 2, 100: 0, 140: 0, 180: 0 })
  expect(games.x01).toEqual({ matches: 2, contested: 2, wins: 2, best: null })
  expect(games.cricket).toMatchObject({ matches: 1, contested: 1, wins: 0, best: 0 })
})
it('does not call a match alone a win', () => {
  expect(playerSummary([x01(['Ivan'])], 'Ivan').games.x01).toEqual({ matches: 1, contested: 0, wins: 0, best: null })
})
it('keeps the best result of the games that have one', () => {
  const solo = (visits: string[]): Match => ({ ...base, game: 'bobs27', names: ['Ana'], config: { legs: 1 }, visits: visits.map(ds) })
  const lost = ['–', '–', '–', '–', '–']
  expect(playerSummary([solo(lost), solo(['D1', ...lost])], 'Ana').games.bobs27?.best).toBe(-3)
  const c121: Match = { ...base, game: 'c121', names: ['Ana'], config: { ...DEFAULT_CONFIGS.c121, attempts: 1 }, visits: [ds('T20 T11 D14')] }
  expect(playerSummary([c121], 'Ana').games.c121?.best).toBe(121)
})
it('has nothing to say about strangers', () => {
  expect(playerSummary([cricket], 'Petra')).toEqual({ x01: null, games: {} })
})
