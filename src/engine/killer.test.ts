import { describe, expect, it } from 'vitest'
import { live, replayGame } from './game'
import { killer, randomNumbers, type KillerConfig } from './killer'
import { ds } from './testing'

const base: KillerConfig = { lives: 3, hit: 'double', numbers: [20, 5, 1], legs: 1 }
const play = (visits: string[], over: Partial<KillerConfig> = {}, players = 3) => replayGame(killer, { ...base, ...over }, players, visits.map(ds))

describe('killer', () => {
  it('makes a killer of whoever hits their own double', () => {
    expect(play(['20 T20 –']).players[0].killer).toBe(false)
    expect(play(['D20']).players[0]).toMatchObject({ killer: true, lives: 3 })
  })
  it('lets only killers take lives', () => {
    expect(play(['D5']).players[1].lives).toBe(3)
    expect(play(['D20 D5 D5']).players[1].lives).toBe(1)
  })
  it('costs a killer a life to hit their own double', () => {
    expect(play(['D20 D20']).players[0].lives).toBe(2)
  })
  it('skips players who are out, and the last one standing wins', () => {
    const state = play(['D20 D5 D5', '–', '–', 'D5'])
    expect(state.players[1]).toMatchObject({ out: true, lives: 0 })
    expect(state.current).toBe(2)
    expect(play(['D20 D5 D5', '–', '–', 'D5', '–', 'D1 D1 D1'])).toMatchObject({ winner: 0 })
  })
  it('hands the leg over when the last killer knocks themselves out', () => {
    expect(play(['D20 D20 D20', '–', 'D20'], {}, 2).winner).toBe(1)
    expect(live(killer, play(['D20 D20 D20', '–', '–']), ds('D20'), base).over).toBe(true)
  })
  it('can count any part of the number', () => {
    expect(play(['20 5 T5'], { hit: 'any' }).players[1].lives).toBe(1)
  })
  it('deals different numbers', () => {
    const numbers = randomNumbers(8)
    expect(new Set(numbers).size).toBe(8)
    expect(numbers.every((n) => n >= 1 && n <= 20)).toBe(true)
    expect(randomNumbers(3, [7, 9]).slice(0, 2)).toEqual([7, 9])
  })
})
