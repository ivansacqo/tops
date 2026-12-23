import { describe, expect, it } from 'vitest'
import { bobs27 } from './bobs27'
import { live, replayGame } from './game'
import { ds } from './testing'

const play = (visits: string[], players = 1) => replayGame(bobs27, { legs: 1 }, players, visits.map(ds))
const perfect = Array.from({ length: 20 }, (_, i) => `D${i + 1} D${i + 1} D${i + 1}`)

describe("bob's 27", () => {
  it('adds the double for each hit and takes it away for none', () => {
    expect(play(['D1 1 D1']).players[0].points).toBe(31)
    expect(play(['1 D2 –']).players[0].points).toBe(25)
    expect(play(['D1', '–']).players[0].points).toBe(25)
  })
  it('takes nothing away before the turn is over', () => {
    expect(live(bobs27, play([]), ds('– –'), { legs: 1 }).players[0].points).toBe(27)
  })
  it('knows the perfect score', () => {
    expect(play([...perfect, 'Bull Bull Bull'])).toMatchObject({ winner: 0, players: [{ points: 1437 }] })
    expect(play([...perfect, '25 25 25']).players[0].points).toBe(27 + 1260 - 50)
  })
  it('is over for whoever has no points left', () => {
    // 27 - 2 - 4 - 6 - 8 = 7, then the fives take ten.
    const lost = play(['–', '–', '–', '–', '–'])
    expect(lost).toMatchObject({ winner: 0, players: [{ out: true, points: -3 }] })
  })
  it('lets the others play on, and the last one standing wins', () => {
    const hits = (n: number) => `D${n}`
    const visits = [1, 2, 3, 4, 5].flatMap((n) => [hits(n), '–'])
    expect(play(visits, 2)).toMatchObject({ winner: 0 })
    expect(play(visits, 2).players[1].out).toBe(true)
  })
  it('goes to whoever got further, or is a draw', () => {
    const miss = Array.from({ length: 10 }, () => '–')
    expect(play(miss, 2).winner).toBe('draw')
    const both = perfect.flatMap((visit) => [visit, visit])
    expect(play([...both, 'Bull', '–'], 2).winner).toBe(0)
    expect(play([...both, 'Bull', 'Bull'], 2).winner).toBe('draw')
  })
  it('counts doubles hit', () => {
    expect(play(['D1 – D1', 'D2']).tally[0]).toEqual({ darts: 6, hits: 3 })
    expect(play([...perfect, 'Bull']).tally[0]).toEqual({ darts: 63, hits: 61 })
  })
})
