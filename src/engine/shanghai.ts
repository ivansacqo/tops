import { BULL } from './clock'
import { roundEnds, type Game, type Seat } from './game'
import { dartValue } from './types'

export interface ShanghaiConfig { rounds: number; legs: number }
export interface ShanghaiPlayer extends Seat { points: number }

/** The number of a round, from the turns already finished. Tied leaders may play on past 20. */
export const roundTarget = (turns: number) => (turns < 20 ? turns + 1 : BULL)

export const shanghai: Game<ShanghaiConfig, ShanghaiPlayer> = {
  deal: (_, count) => Array.from({ length: count }, () => ({ out: false, points: 0 })),
  play(leg, darts, { rounds }, done) {
    const { current, turns } = leg
    const good = darts.filter((dart) => dart.segment === roundTarget(turns[current]))
    let players = leg.players.map((player, i) => (i === current ? { ...player, points: player.points + good.reduce((sum, dart) => sum + dartValue(dart), 0) } : player))
    const hits = good.length
    if (new Set(good.map((dart) => dart.multiplier)).size === 3) return { players, hits, winner: current }

    if (done && turns[current] + 1 >= rounds && roundEnds(leg, players)) {
      const best = Math.max(...players.filter((player) => !player.out).map((player) => player.points))
      players = players.map((player) => ({ ...player, out: player.out || player.points < best }))
      if (players.filter((player) => !player.out).length === 1) return { players, hits, winner: players.findIndex((player) => !player.out) }
    }
    return { players, hits }
  },
}
