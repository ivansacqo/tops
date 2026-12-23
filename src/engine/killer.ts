import type { Game, Seat } from './game'

export interface KillerConfig {
  lives: number
  /** Only the double of a number counts, or any part of it. */
  hit: 'double' | 'any'
  /** The number of each player, in playing order. */
  numbers: number[]
  legs: number
}
export interface KillerPlayer extends Seat { number: number; lives: number; killer: boolean }

/** Different numbers for everybody. Numbers already given out stay. */
export function randomNumbers(count: number, kept: number[] = []) {
  const numbers = kept.slice(0, count)
  const free = Array.from({ length: 20 }, (_, i) => i + 1).filter((n) => !numbers.includes(n))
  while (numbers.length < count) numbers.push(...free.splice(Math.floor(Math.random() * free.length), 1))
  return numbers
}

export const killer: Game<KillerConfig, KillerPlayer> = {
  deal: ({ lives, numbers }, count) => Array.from({ length: count }, (_, i) => ({ out: false, number: numbers[i], lives, killer: false })),
  play({ players: before, current }, darts, { hit }) {
    const players = before.map((player) => ({ ...player }))
    const thrower = players[current]
    let hits = 0
    for (const { segment, multiplier } of darts) {
      const struck = players.find((player) => player.number === segment && !player.out)
      if (!struck || (hit === 'double' && multiplier !== 2)) continue
      if (struck === thrower && !thrower.killer) {
        thrower.killer = true
        hits++
        continue
      }
      if (!thrower.killer) continue
      if (struck !== thrower) hits++
      struck.lives--
      struck.out = struck.lives === 0
      const standing = players.filter((player) => !player.out)
      if (standing.length === 1) return { players, hits, winner: players.indexOf(standing[0]) }
      if (thrower.out) return { players, hits, over: true }
    }
    return { players, hits }
  },
}
