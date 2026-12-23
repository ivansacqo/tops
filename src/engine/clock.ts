import type { Game, Seat } from './game'

export const BULL = 25
export interface ClockConfig {
  /** Any part of the number, any part with doubles and trebles moving two and three ahead, or doubles only. */
  hit: 'any' | 'skip' | 'double'
  legs: number
}
export interface ClockPlayer extends Seat {
  /** 1 to 20, then the bull. */
  target: number
}

export const clock: Game<ClockConfig, ClockPlayer> = {
  deal: (_, count) => Array.from({ length: count }, () => ({ out: false, target: 1 })),
  play({ players, current }, darts, { hit }) {
    let { target } = players[current]
    let hits = 0
    const after = () => players.map((player, i) => (i === current ? { ...player, target } : player))
    for (const { segment, multiplier } of darts) {
      if (segment !== target || (hit === 'double' && multiplier !== 2)) continue
      hits++
      if (target === BULL) return { players: after(), hits, winner: current }
      const next = target + (hit === 'skip' ? multiplier : 1)
      target = next > 20 ? BULL : next
    }
    return { players: after(), hits }
  },
}
