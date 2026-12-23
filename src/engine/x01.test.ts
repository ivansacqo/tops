import { describe, expect, it } from 'vitest'
import { minDartsToFinish, possibleTotals, suggestCheckout } from './checkout'
import { dartLabel, dartValue, satisfies, type Dart, type Multiplier, type Rule } from './types'
import { average, checkTotal, playDarts, replay, type Visit, type X01Config } from './x01'

const d = (text: string): Dart => {
  if (text === 'Bull') return { segment: 25, multiplier: 2 }
  const multiplier = ({ D: 2, T: 3 }[text[0]] ?? 1) as Multiplier
  return { segment: Number(text.replace(/[DT]/, '')), multiplier }
}
const ds = (text: string) => text.split(' ').map(d)
const config = (over: Partial<X01Config> = {}): X01Config => ({ start: 501, in: 'single', out: 'double', legs: 2, sets: 1, ...over })
const total = (value: number, closedWith?: number): Visit => ({ kind: 'total', total: value, closedWith })
const route = (score: number, out: Rule = 'double', darts = 3) => suggestCheckout(score, out, darts)?.map(dartLabel).join(' ') ?? null
const RULES: Rule[] = ['single', 'double', 'master']

describe('checkout', () => {
  it.each([[170, 'T20 T20 Bull'], [167, 'T20 T19 Bull'], [160, 'T20 T20 D20'], [100, 'T20 D20'], [60, '20 D20'], [40, 'D20'], [32, 'D16'], [2, 'D1']])(
    '%i is %s', (score, expected) => expect(route(score)).toBe(expected))

  it('knows the scores that double out cannot close', () => {
    const closed = Array.from({ length: 170 }, (_, i) => i + 1).filter((score) => !route(score))
    expect(closed).toEqual([1, 159, 162, 163, 165, 166, 168, 169])
  })
  it('knows the highest finish of each rule', () => {
    expect([route(180), route(171)]).toEqual([null, null])
    expect(route(180, 'master')).toBe('T20 T20 T20')
    expect(route(180, 'single')).toBe('T20 T20 T20')
    expect(route(1, 'single')).toBe('1')
    expect(route(1, 'master')).toBeNull()
  })
  it('only suggests routes that add up and close legally', () => {
    for (const out of RULES) for (const opening of RULES) for (const darts of [1, 2, 3]) for (let score = 1; score <= 180; score++) {
      const path = suggestCheckout(score, out, darts, opening)
      if (!path) continue
      expect(path.length).toBeLessThanOrEqual(darts)
      expect(path.reduce((sum, dart) => sum + dartValue(dart), 0)).toBe(score)
      expect(satisfies(path.at(-1)!, out) && satisfies(path[0], opening)).toBe(true)
    }
  })
  it('adapts to the darts left in hand', () => {
    expect(route(50, 'double', 1)).toBe('Bull')
    expect(route(100, 'double', 1)).toBeNull()
    expect([minDartsToFinish(40, 'double'), minDartsToFinish(100, 'double'), minDartsToFinish(170, 'double')]).toEqual([1, 2, 3])
  })
  it('knows the totals three darts cannot score', () => {
    const missing = Array.from({ length: 181 }, (_, i) => i).filter((value) => !possibleTotals().has(value))
    expect(missing).toEqual([163, 166, 169, 172, 173, 175, 176, 178, 179])
  })
})

describe('a turn', () => {
  const play = (remaining: number, darts: string, over: Partial<X01Config> = {}, opened = true) =>
    playDarts({ remaining, opened }, ds(darts), config(over))

  it('busts below zero, on one and on zero without a double', () => {
    expect(play(20, 'T20')).toMatchObject({ bust: true, remaining: 20, over: true })
    expect(play(21, '20')).toMatchObject({ bust: true, remaining: 21 })
    expect(play(20, '20')).toMatchObject({ bust: true, remaining: 20 })
    expect(play(100, 'T20 20 20')).toMatchObject({ bust: true, remaining: 100 })
  })
  it('allows one left, and any finish, on single out', () => {
    expect(play(21, '20', { out: 'single' })).toMatchObject({ bust: false, remaining: 1 })
    expect(play(20, '20', { out: 'single' })).toMatchObject({ won: true })
  })
  it('scores nothing until the leg is opened', () => {
    expect(play(501, '20 T20 D20', { in: 'double' }, false)).toMatchObject({ scored: 40, opened: true })
    expect(play(501, '20 T20 D20', { in: 'master' }, false)).toMatchObject({ scored: 100 })
    expect(play(501, '20 20 20', { in: 'double' }, false)).toMatchObject({ scored: 0, opened: false })
  })
  it('handles all nine pairs of in and out rules', () => {
    const allowed = { single: ['20', 'D20', 'T20'], double: ['D20'], master: ['D20', 'T20'] }
    for (const inRule of RULES) for (const out of RULES) for (const text of ['20', 'D20', 'T20']) {
      const rules = { in: inRule, out }
      expect(play(501, text, rules, inRule === 'single').scored > 0).toBe(allowed[inRule].includes(text))
      expect(play(dartValue(d(text)), text, rules).won).toBe(allowed[out].includes(text))
    }
  })
})

describe('typed totals', () => {
  const check = (remaining: number, value: number, over: Partial<X01Config> = {}, opened = true) =>
    checkTotal({ remaining, opened }, value, config(over))
  it('sorts them into scores, busts, finishes and mistakes', () => {
    expect(check(501, 180).status).toBe('ok')
    expect(check(501, 179).status).toBe('impossible')
    expect(check(501, 181).status).toBe('impossible')
    expect(check(41, 40).status).toBe('bust')
    expect(check(41, 60).status).toBe('bust')
    expect(check(159, 159).status).toBe('no-finish')
    expect(check(100, 100)).toEqual({ status: 'finish', minDarts: 2 })
  })
  it('respects the opening dart', () => {
    expect(check(501, 180, { in: 'double' }, false).status).toBe('impossible')
    expect(check(501, 160, { in: 'double' }, false).status).toBe('ok')
    expect(check(501, 1, { in: 'double' }, false).status).toBe('impossible')
  })
})

describe('a match', () => {
  const nineDarter = [total(180), total(180), total(141, 3)]
  const legFor = (winner: 0 | 1, starter: 0 | 1) =>
    winner === starter
      ? nineDarter.flatMap((visit, i) => (i < 2 ? [visit, total(0)] : [visit]))
      : nineDarter.flatMap((visit) => [total(0), visit])

  it('alternates who starts and ends after the last leg', () => {
    const one = replay(config(), 2, legFor(0, 0))
    expect(one).toMatchObject({ current: 1, legNumber: 2, winner: null })
    const two = replay(config(), 2, [...legFor(0, 0), ...legFor(0, 1)])
    expect(two.winner).toBe(0)
    expect(two.players[0]).toMatchObject({ legs: 2, stats: { bestLeg: 9, highFinish: 141 } })
  })
  it('undoes across a leg and a set by dropping the last visit', () => {
    const visits = [...legFor(0, 0), ...legFor(0, 1)]
    const sets = config({ sets: 2 })
    expect(replay(sets, 2, visits)).toMatchObject({ setNumber: 2, legNumber: 1, current: 1 })
    const undone = replay(sets, 2, visits.slice(0, -1))
    expect(undone).toMatchObject({ setNumber: 1, legNumber: 2, current: 0 })
    expect(undone.players[0]).toMatchObject({ remaining: 141, legs: 1, sets: 0 })
  })
  it('counts a bust as three darts and the closing visit as thrown', () => {
    const solo = replay(config({ start: 101, legs: 1 }), 1, [{ kind: 'darts', darts: ds('T20 T20') }, { kind: 'darts', darts: ds('T17 Bull') }])
    expect(solo.players[0].stats).toMatchObject({ points: 101, darts: 5, highFinish: 101 })
    expect(average(101, 5)).toBeCloseTo(60.6)
  })
  it('tracks doubles for darts entered one by one', () => {
    const solo = replay(config({ start: 101, legs: 1 }), 1, [{ kind: 'darts', darts: ds('T20 1 20') }, { kind: 'darts', darts: ds('10 D5') }])
    expect(solo.players[0].stats).toMatchObject({ doubleAttempts: 3, doubleHits: 1 })
  })
})
