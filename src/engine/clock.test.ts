import { describe, expect, it } from 'vitest'
import { clock, type ClockConfig } from './clock'
import { live, replayGame } from './game'
import { ds } from './testing'

const play = (visits: string[], over: Partial<ClockConfig> = {}, players = 1) => replayGame(clock, { hit: 'any', legs: 1, ...over }, players, visits.map(ds))
const RUN = ['1 2 3', '4 5 6', '7 8 9', '10 11 12', '13 14 15', '16 17 18', '19 20']

describe('around the clock', () => {
  it('moves on only when the target is hit', () => {
    expect(play(['1 3 2']).players[0].target).toBe(3)
    expect(play(['D1 T2 –']).players[0].target).toBe(3)
  })
  it('goes 1 to 20 and then the bull', () => {
    expect(play(RUN)).toMatchObject({ winner: null, players: [{ target: 25 }] })
    expect(play([...RUN, '– 25']).winner).toBe(0)
    expect(play([...RUN, 'Bull']).winner).toBe(0)
  })
  it('skips ahead on doubles and trebles, but never past the bull', () => {
    const skip = { hit: 'skip' } as const
    expect(play(['T1 D4'], skip).players[0].target).toBe(6)
    expect(play(['1 T2 T5', 'T8 T11 T14', 'T17 T20'], skip)).toMatchObject({ winner: null, players: [{ target: 25 }] })
  })
  it('can ask for doubles only', () => {
    const double = { hit: 'double' } as const
    expect(play(['1 T1 D1'], double).players[0].target).toBe(2)
    const doubles = RUN.map((visit) => visit.split(' ').map((n) => `D${n}`).join(' '))
    expect(play([...doubles, '25'], double).winner).toBeNull()
    expect(play([...doubles, 'Bull'], double).winner).toBe(0)
  })
  it('ends on the winning dart and counts hits', () => {
    const before = play([...RUN])
    expect(live(clock, before, ds('25'), { hit: 'any', legs: 1 }).over).toBe(true)
    expect(play([...RUN, '– 25']).tally[0]).toEqual({ darts: 23, hits: 21 })
  })
})
