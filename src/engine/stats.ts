import type { GameId, Match } from '@/storage/match'
import { bobs27 } from './bobs27'
import { c121 } from './c121'
import { clock } from './clock'
import { cricket } from './cricket'
import { replayGame } from './game'
import { shanghai } from './shanghai'
import { winnerOf } from './replay'
import { replay, type PlayerStats } from './x01'

export interface GameSummary {
  matches: number
  /** Matches with an opponent. Only those can be won. */
  contested: number
  wins: number
  /** Best result, where the game has one: marks per turn, fewest darts, points or highest finish. */
  best: number | null
}
export interface PlayerSummary { x01: PlayerStats | null; games: Partial<Record<GameId, GameSummary>> }

export const sameName = (a: string, b: string) => a.trim().toLocaleLowerCase('hr') === b.trim().toLocaleLowerCase('hr')

function result(match: Match, seat: number): number | null {
  const count = match.names.length
  switch (match.game) {
    case 'cricket': {
      const { darts, hits } = replayGame(cricket, match.config, count, match.visits).tally[seat]
      return darts ? (hits / darts) * 3 : null
    }
    case 'clock': {
      const state = replayGame(clock, match.config, count, match.visits)
      return state.winner === seat && match.config.legs === 1 ? state.tally[seat].darts : null
    }
    case 'shanghai': return replayGame(shanghai, match.config, count, match.visits).players[seat].points
    case 'bobs27': return replayGame(bobs27, match.config, count, match.visits).players[seat].points
    case 'c121': return replayGame(c121, match.config, count, match.visits).players[seat].best || null
    default: return null
  }
}

function add(a: PlayerStats | null, b: PlayerStats): PlayerStats {
  if (!a) return b
  return {
    points: a.points + b.points, darts: a.darts + b.darts,
    first9Points: a.first9Points + b.first9Points, first9Darts: a.first9Darts + b.first9Darts,
    tons: { 60: a.tons[60] + b.tons[60], 100: a.tons[100] + b.tons[100], 140: a.tons[140] + b.tons[140], 180: a.tons[180] + b.tons[180] },
    highFinish: Math.max(a.highFinish, b.highFinish),
    bestLeg: a.bestLeg === null || b.bestLeg === null ? (a.bestLeg ?? b.bestLeg) : Math.min(a.bestLeg, b.bestLeg),
    doubleAttempts: a.doubleAttempts + b.doubleAttempts, doubleHits: a.doubleHits + b.doubleHits,
  }
}

export function playerSummary(matches: Match[], name: string): PlayerSummary {
  const summary: PlayerSummary = { x01: null, games: {} }
  for (const match of matches) {
    const seat = match.names.findIndex((other) => sameName(other, name))
    if (seat < 0) continue
    if (match.game === 'x01') summary.x01 = add(summary.x01, replay(match.config, match.names.length, match.visits).players[seat].stats)
    const known = summary.games[match.game] ?? { matches: 0, contested: 0, wins: 0, best: null }
    const contested = match.names.length > 1
    const now = result(match, seat)
    const better = match.game === 'clock' ? Math.min : Math.max
    summary.games[match.game] = {
      matches: known.matches + 1,
      contested: known.contested + (contested ? 1 : 0),
      wins: known.wins + (contested && winnerOf(match) === seat ? 1 : 0),
      best: known.best === null || now === null ? (known.best ?? now) : better(known.best, now),
    }
  }
  return summary
}
