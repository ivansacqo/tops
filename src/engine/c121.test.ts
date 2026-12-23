import { describe, expect, it } from 'vitest'
import { c121, type C121Config } from './c121'
import { live, replayGame } from './game'
import { ds } from './testing'

const base: C121Config = { attempts: 3, miss: 'back', legs: 1 }
const play = (visits: string[], over: Partial<C121Config> = {}, players = 1) => replayGame(c121, { ...base, ...over }, players, visits.map(ds))
const OUT = 'T20 T11 D14'

describe('121', () => {
  it('moves the target up after a finish', () => {
    expect(play([OUT]).players[0]).toMatchObject({ target: 122, remaining: 122, best: 121, attempt: 1 })
  })
  it('gives nine darts, one turn after another', () => {
    expect(play(['T20'], {}, 2)).toMatchObject({ current: 0, players: [{ remaining: 61, visit: 1, target: 121 }, {}] })
    expect(play(['T20', '–', '–'], {}, 2)).toMatchObject({ current: 1, players: [{ remaining: 121, visit: 0, attempt: 1 }, {}] })
    expect(play([OUT], {}, 2).current).toBe(1)
  })
  it('returns to the start of the turn on a bust and ends it', () => {
    const state = play(['T20 T20'])
    expect(state.players[0]).toMatchObject({ remaining: 121, visit: 1 })
    expect(live(c121, play([]), ds('T20 T20'), base).over).toBe(true)
  })
  it('goes back to 121 after a miss, or one lower', () => {
    const failed = [OUT, OUT.replace('D14', '–'), '–', '–']
    expect(play(failed).players[0].target).toBe(121)
    expect(play(failed, { miss: 'down' }).players[0].target).toBe(121)
    expect(play(['–', '–', '–'], { miss: 'down' }).players[0].target).toBe(120)
  })
  it('is over after the agreed attempts, for the highest finish', () => {
    const miss = ['–', '–', '–']
    expect(play([OUT, ...miss, ...miss])).toMatchObject({ winner: 0, players: [{ best: 121 }] })
    expect(play([...miss, OUT, ...miss, ...miss, ...miss, ...miss], {}, 2).winner).toBe(1)
    expect(play([OUT, OUT, ...miss, ...miss, ...miss, ...miss], {}, 2).winner).toBe('draw')
  })
  it('counts attempts closed', () => {
    expect(play([OUT, 'T20 T10 D16']).tally[0]).toEqual({ darts: 6, hits: 2 })
  })
})
