import type { Game, Seat } from './game'

export const CRICKET_TARGETS = [20, 19, 18, 17, 16, 15, 25]
export interface CricketConfig {
  /** Standard: points are good and go to the thrower. Cut-throat: they are bad and go to opponents. */
  variant: 'standard' | 'cutthroat'
  legs: number
}
export interface CricketPlayer extends Seat {
  /** Marks per target, in the order of CRICKET_TARGETS. Three close it. */
  marks: number[]
  points: number
}
const closed = (player: CricketPlayer) => player.marks.every((marks) => marks >= 3)

export const cricket: Game<CricketConfig, CricketPlayer> = {
  deal: (_, count) => Array.from({ length: count }, () => ({ out: false, marks: CRICKET_TARGETS.map(() => 0), points: 0 })),
  play({ players: before, current }, darts, { variant }) {
    const players = before.map((player) => ({ ...player, marks: [...player.marks] }))
    const thrower = players[current]
    let hits = 0
    for (const { segment, multiplier } of darts) {
      const target = CRICKET_TARGETS.indexOf(segment)
      if (target < 0) continue
      const closing = Math.min(multiplier, 3 - thrower.marks[target])
      const extra = multiplier - closing
      thrower.marks[target] += closing
      const open = players.filter((player, i) => i !== current && player.marks[target] < 3)
      hits += closing + (open.length ? extra : 0)
      if (open.length) for (const player of variant === 'standard' ? [thrower] : open) player.points += extra * segment

      const best = Math[variant === 'standard' ? 'max' : 'min'](...players.map((player) => player.points))
      const wins = (i: number) => closed(players[i]) && players[i].points === best
      // Cut-throat points can hand the leg to somebody who has already closed everything.
      const winner = wins(current) ? current : players.findIndex((_, i) => wins(i))
      if (winner >= 0) return { players, hits, winner }
    }
    return { players, hits }
  },
}
