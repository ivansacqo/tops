import { describe, expect, it } from 'vitest'
import { replayGame } from './game'
import { roundTarget, shanghai, type ShanghaiConfig } from './shanghai'
import { ds } from './testing'

const play = (visits: string[], over: Partial<ShanghaiConfig> = {}, players = 2) => replayGame(shanghai, { rounds: 7, legs: 1, ...over }, players, visits.map(ds))

describe('shanghai', () => {
  it('scores only the number of the round', () => {
    expect(play(['1 T1 2', '20 D1 –', 'D2 1 –']).players.map((p) => p.points)).toEqual([8, 2])
  })
  it('is won at once by single, double and treble of the number', () => {
    expect(play(['–', 'T1 1 D1']).winner).toBe(1)
    expect(play(['1 1 T1']).winner).toBeNull()
  })
  it('goes to the higher score after the last round', () => {
    const visits = Array.from({ length: 13 }, (_, i) => (i === 0 ? '1' : '–'))
    expect(play(visits).winner).toBeNull()
    expect(play([...visits, '–']).winner).toBe(0)
    expect(play([...visits, 'D7']).winner).toBe(1)
  })
  it('plays on between tied leaders only', () => {
    const tied = Array.from({ length: 21 }, (_, i) => (i === 0 || i === 1 ? '1' : '–'))
    const state = play(tied, {}, 3)
    expect(state).toMatchObject({ winner: null, current: 0 })
    expect(state.players[2].out).toBe(true)
    expect(play([...tied, '8'], {}, 3).current).toBe(1)
    expect(play([...tied, '8', '–'], {}, 3).winner).toBe(0)
    expect(play([...tied, '8', '8'], {}, 3)).toMatchObject({ winner: null, current: 0 })
  })
  it('moves to the bull when the numbers run out', () => {
    expect([roundTarget(0), roundTarget(19), roundTarget(20), roundTarget(30)]).toEqual([1, 20, 25, 25])
  })
  it('gives a player alone a result', () => {
    expect(play(['1', '2', '3', '4', '5', '6', '7'], {}, 1)).toMatchObject({ winner: 0, players: [{ points: 28 }] })
  })
})
