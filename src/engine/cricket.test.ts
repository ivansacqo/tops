import { describe, expect, it } from 'vitest'
import { cricket, type CricketConfig } from './cricket'
import { live, replayGame } from './game'
import { ds } from './testing'

const config = (over: Partial<CricketConfig> = {}): CricketConfig => ({ variant: 'standard', legs: 1, ...over })
const play = (visits: string[], over: Partial<CricketConfig> = {}, players = 2) => replayGame(cricket, config(over), players, visits.map(ds))
const ALL = ['T20 T19 T18', 'T17 T16 T15', 'Bull 25']
/** The first player closes everything, the others throw what is given. */
const solo = (others: string) => ALL.flatMap((visit, i) => (i < 2 ? [visit, others] : [visit]))

describe('cricket', () => {
  it('counts marks and only the seven targets', () => {
    const { players } = play(['20 D20 14', '25 Bull T1'])
    expect(players[0].marks).toEqual([3, 0, 0, 0, 0, 0, 0])
    expect(players[1].marks).toEqual([0, 0, 0, 0, 0, 0, 3])
    expect(players.map((p) => p.points)).toEqual([0, 0])
  })
  it('scores the marks left over after closing', () => {
    expect(play(['D20 T20 20']).players[0]).toMatchObject({ points: 60, marks: [3, 0, 0, 0, 0, 0, 0] })
    expect(play(['Bull Bull Bull']).players[0].points).toBe(75)
  })
  it('stops scoring once every opponent has closed the number', () => {
    expect(play(['T20', 'T20', 'T20']).players[0].points).toBe(0)
    expect(play(['T20', 'T20', '–', 'T20'], {}, 3).players[0].points).toBe(60)
  })
  it('gives the points to open opponents in cut-throat', () => {
    expect(play(['T20', 'T20', '–', 'T20 20'], { variant: 'cutthroat' }, 3).players.map((p) => p.points)).toEqual([0, 0, 80])
  })
  it('is won by closing everything without trailing', () => {
    const won = play(solo('–'))
    expect(won.winner).toBe(0)
    expect(won.legs).toEqual([1, 0])
    expect(play(solo('T17 T17 T17')).winner).toBeNull()
  })
  it('lets a trailing player win by catching up', () => {
    // The opponent leads by 17, and 19 is still open there.
    const visits = ['T20 T19 T18', 'T17 17 –', 'T17 T16 T15', '–', 'Bull 25']
    expect(play(visits).winner).toBeNull()
    expect(play([...visits, '–', '19']).winner).toBe(0)
  })
  it('can be won on the throw of somebody else in cut-throat', () => {
    // Player 1 has closed everything but trails player 2, until player 3 gives player 2 points.
    const visits = ['–', 'T20 20', '–', 'T20 T19 T18', '–', '–', 'T17 T16 T15', '–', '–', 'Bull 25', '–']
    expect(play(visits, { variant: 'cutthroat' }, 3)).toMatchObject({ winner: null, current: 2 })
    expect(play([...visits, 'T19 D19'], { variant: 'cutthroat' }, 3).winner).toBe(0)
  })
  it('plays legs with a new starter each time', () => {
    const state = play(solo('–'), { legs: 2 })
    expect(state).toMatchObject({ winner: null, legs: [1, 0], current: 1, starter: 1, legNumber: 2 })
    expect(state.players[0]).toMatchObject({ points: 0, marks: [0, 0, 0, 0, 0, 0, 0] })
  })
  it('undoes across a leg by dropping the last visit', () => {
    const visits = solo('–')
    expect(play(visits.slice(0, -1), { legs: 2 })).toMatchObject({ legs: [0, 0], current: 0, legNumber: 1 })
  })
  it('ends the turn at once when it wins, and counts darts and marks', () => {
    const before = play(solo('–').slice(0, -1))
    expect(live(cricket, before, ds('Bull'), config()).over).toBe(false)
    expect(live(cricket, before, ds('Bull 25'), config()).over).toBe(true)
    expect(play(solo('–')).tally[0]).toEqual({ darts: 8, hits: 21 })
  })
  it('counts only marks that closed or scored', () => {
    expect(play(['T20', 'T20', 'T20 T19 1']).tally[0]).toEqual({ darts: 6, hits: 6 })
  })
})
