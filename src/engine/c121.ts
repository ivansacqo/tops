import type { Game, Seat } from './game'
import { playDarts, type X01Config } from './x01'

export interface C121Config {
  /** Goes at a finish, nine darts each. */
  attempts: number
  /** After a miss the target returns to 121, or drops by one. */
  miss: 'back' | 'down'
  legs: number
}
export interface C121Player extends Seat {
  target: number
  remaining: number
  /** Turns used in this attempt. */
  visit: number
  /** Attempts finished. */
  attempt: number
  /** Highest target closed. */
  best: number
}
export const C121_RULES: X01Config = { start: 121, in: 'single', out: 'double', legs: 1, sets: 1 }
const TURNS = 3
const LOWEST = 61

export const c121: Game<C121Config, C121Player> = {
  deal: (_, count) => Array.from({ length: count }, () => ({ out: false, target: 121, remaining: 121, visit: 0, attempt: 0, best: 0 })),
  play({ players: before, current }, darts, { attempts, miss }, done) {
    const player = before[current]
    const { remaining, won, over } = playDarts({ remaining: player.remaining, opened: true }, darts, C121_RULES)
    const put = (next: Partial<C121Player>) => before.map((other, i) => (i === current ? { ...player, ...next } : other))
    if (!done) return { players: put({ remaining }), hits: 0, over }
    if (!won && player.visit + 1 < TURNS) return { players: put({ remaining, visit: player.visit + 1 }), hits: 0, over, stay: true }

    const target = won ? player.target + 1 : miss === 'back' ? 121 : Math.max(LOWEST, player.target - 1)
    const players = put({ target, remaining: target, visit: 0, attempt: player.attempt + 1, best: won ? Math.max(player.best, player.target) : player.best })
    const played = { players, hits: won ? 1 : 0, over }
    if (players.some(({ attempt }) => attempt < attempts)) return played
    const best = Math.max(...players.map((other) => other.best))
    const leaders = players.flatMap((other, i) => (other.best === best ? [i] : []))
    return { ...played, winner: leaders.length === 1 ? leaders[0] : 'draw' }
  },
}
