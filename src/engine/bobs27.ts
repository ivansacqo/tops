import { roundEnds, type Game, type Seat } from './game'
import { roundTarget } from './shanghai'

export interface Bobs27Config { legs: number }
export interface Bobs27Player extends Seat { points: number }
const ROUNDS = 21

export const bobs27: Game<Bobs27Config, Bobs27Player> = {
  deal: (_, count) => Array.from({ length: count }, () => ({ out: false, points: 27 })),
  play(leg, darts, _, done) {
    const { current, turns } = leg
    const target = roundTarget(turns[current])
    const hits = darts.filter((dart) => dart.segment === target && dart.multiplier === 2).length
    const players = leg.players.map((player, i) => {
      if (i !== current) return player
      const points = player.points + (hits ? hits : done ? -1 : 0) * target * 2
      return { points, out: done && points <= 0 }
    })
    if (!done || !roundEnds(leg, players)) return { players, hits }

    const played = turns[current] + 1
    const standing = players.filter((player) => !player.out)
    if (standing.length > (players.length > 1 ? 1 : 0) && played < ROUNDS) return { players, hits }
    // When nobody is left, whoever went out in this round got the furthest.
    const inIt = players.map((player, i) => (standing.length ? !player.out : i === current || turns[i] === played))
    const best = Math.max(...players.filter((_, i) => inIt[i]).map((player) => player.points))
    const winners = players.flatMap((player, i) => (inIt[i] && player.points === best ? [i] : []))
    return { players, hits, winner: winners.length === 1 ? winners[0] : 'draw' }
  },
}
