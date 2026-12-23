import { minDartsToFinish, possibleTotals } from './checkout'
import { dartValue, satisfies, type Dart, type Rule } from './types'

export interface X01Config {
  start: number
  in: Rule
  out: Rule
  /** Legs that win a set, and sets that win the match. */
  legs: number
  sets: number
}
export const DEFAULT_X01: X01Config = { start: 501, in: 'single', out: 'double', legs: 2, sets: 1 }

/** One turn as it was entered. The whole match is a list of these. */
export type Visit =
  | { kind: 'darts'; darts: Dart[] }
  | { kind: 'total'; total: number; /** Darts thrown when the visit closed the leg. */ closedWith?: number }
  | { kind: 'bust' }

export interface PlayerStats {
  points: number
  darts: number
  first9Points: number
  first9Darts: number
  tons: { 60: number; 100: number; 140: number; 180: number }
  highFinish: number
  bestLeg: number | null
  /** Known only for visits entered dart by dart. */
  doubleAttempts: number
  doubleHits: number
}

export interface X01Player {
  remaining: number
  opened: boolean
  legs: number
  sets: number
  legDarts: number
  last: { scored: number; bust: boolean } | null
  stats: PlayerStats
}

export interface X01State {
  players: X01Player[]
  current: number
  legStarter: number
  setStarter: number
  legNumber: number
  setNumber: number
  winner: number | null
}

export interface TurnResult {
  remaining: number
  opened: boolean
  scored: number
  darts: number
  bust: boolean
  won: boolean
  /** The turn is over: three darts, a bust or a finish. */
  over: boolean
  doubleAttempts: number
}

const emptyStats = (): PlayerStats => ({
  points: 0, darts: 0, first9Points: 0, first9Darts: 0,
  tons: { 60: 0, 100: 0, 140: 0, 180: 0 },
  highFinish: 0, bestLeg: null, doubleAttempts: 0, doubleHits: 0,
})

export function initialState(config: X01Config, playerCount: number): X01State {
  return {
    players: Array.from({ length: playerCount }, () => ({
      remaining: config.start, opened: config.in === 'single', legs: 0, sets: 0, legDarts: 0, last: null, stats: emptyStats(),
    })),
    current: 0, legStarter: 0, setStarter: 0, legNumber: 1, setNumber: 1, winner: null,
  }
}

const isBust = (left: number, out: Rule) => left < 0 || (left === 1 && out !== 'single')
const isOnDouble = (left: number) => left === 50 || (left <= 40 && left >= 2 && left % 2 === 0)

/** Plays darts from the start of a turn. Also used while the turn is still being entered. */
export function playDarts(player: Pick<X01Player, 'remaining' | 'opened'>, darts: Dart[], config: X01Config): TurnResult {
  let { remaining, opened } = player
  let doubleAttempts = 0
  const bust = (thrown: number): TurnResult => ({
    remaining: player.remaining, opened: player.opened, scored: 0, darts: thrown, bust: true, won: false, over: true, doubleAttempts,
  })
  for (const [index, dart] of darts.entries()) {
    if (config.out === 'double' && opened && isOnDouble(remaining)) doubleAttempts++
    if (!opened) {
      if (!satisfies(dart, config.in)) continue
      opened = true
    }
    const left = remaining - dartValue(dart)
    if (isBust(left, config.out) || (left === 0 && !satisfies(dart, config.out))) return bust(index + 1)
    remaining = left
    if (left === 0) {
      return { remaining, opened, scored: player.remaining, darts: index + 1, bust: false, won: true, over: true, doubleAttempts }
    }
  }
  return {
    remaining, opened, scored: player.remaining - remaining, darts: darts.length,
    bust: false, won: false, over: darts.length >= 3, doubleAttempts,
  }
}

export type TotalCheck =
  | { status: 'ok' }
  | { status: 'bust' }
  /** Reaches zero: ask how many darts it took, from `minDarts` up. */
  | { status: 'finish'; minDarts: number }
  | { status: 'impossible' }
  /** Reaches zero, but no three darts close this score under the out-rule. */
  | { status: 'no-finish' }

export function checkTotal(player: Pick<X01Player, 'remaining' | 'opened'>, total: number, config: X01Config): TotalCheck {
  const opening = player.opened ? 'single' : config.in
  if (!Number.isInteger(total) || total < 0 || !possibleTotals(opening).has(total)) return { status: 'impossible' }
  const left = player.remaining - total
  if (left === 0) {
    const minDarts = minDartsToFinish(player.remaining, config.out, opening)
    return minDarts ? { status: 'finish', minDarts } : { status: 'no-finish' }
  }
  return isBust(left, config.out) ? { status: 'bust' } : { status: 'ok' }
}

function resolve(player: X01Player, visit: Visit, config: X01Config): TurnResult {
  const bust: TurnResult = {
    remaining: player.remaining, opened: player.opened, scored: 0, darts: 3, bust: true, won: false, over: true, doubleAttempts: 0,
  }
  if (visit.kind === 'bust') return bust
  // A bust uses up the turn, so the average counts all three darts.
  if (visit.kind === 'darts') {
    const result = playDarts(player, visit.darts, config)
    return result.won ? result : { ...result, darts: 3 }
  }
  const check = checkTotal(player, visit.total, config)
  if (check.status === 'impossible') throw new Error(`Impossible total: ${visit.total}`)
  if (check.status === 'bust' || check.status === 'no-finish') return bust
  const won = check.status === 'finish'
  return {
    remaining: player.remaining - visit.total, opened: player.opened || visit.total > 0, scored: visit.total,
    darts: won ? Math.max(visit.closedWith ?? 3, check.minDarts) : 3, bust: false, won, over: true, doubleAttempts: 0,
  }
}

function withStats(player: X01Player, turn: TurnResult, visit: Visit): X01Player {
  const { stats } = player
  const tons = { ...stats.tons }
  const band = ([180, 140, 100, 60] as const).find((limit) => turn.scored >= limit)
  if (band) tons[band]++
  const inFirst9 = player.legDarts < 9
  const legDarts = player.legDarts + turn.darts
  return {
    ...player,
    remaining: turn.remaining,
    opened: turn.opened,
    legDarts,
    last: { scored: turn.scored, bust: turn.bust },
    stats: {
      points: stats.points + turn.scored,
      darts: stats.darts + turn.darts,
      first9Points: stats.first9Points + (inFirst9 ? turn.scored : 0),
      first9Darts: stats.first9Darts + (inFirst9 ? turn.darts : 0),
      tons,
      highFinish: turn.won ? Math.max(stats.highFinish, turn.scored) : stats.highFinish,
      bestLeg: turn.won ? Math.min(stats.bestLeg ?? Infinity, legDarts) : stats.bestLeg,
      doubleAttempts: stats.doubleAttempts + turn.doubleAttempts,
      doubleHits: stats.doubleHits + (turn.won && turn.doubleAttempts > 0 && visit.kind === 'darts' ? 1 : 0),
    },
  }
}

export function applyVisit(state: X01State, visit: Visit, config: X01Config): X01State {
  if (state.winner !== null) return state
  const count = state.players.length
  const turn = resolve(state.players[state.current], visit, config)
  let players = state.players.map((player, index) => (index === state.current ? withStats(player, turn, visit) : player))
  if (!turn.won) return { ...state, players, current: (state.current + 1) % count }

  const winner = state.current
  const winsSet = players[winner].legs + 1 >= config.legs
  const winsMatch = winsSet && players[winner].sets + 1 >= config.sets
  players = players.map((player, index) => {
    const won = index === winner
    if (winsMatch) return won ? { ...player, legs: player.legs + 1, sets: player.sets + 1 } : player
    return {
      ...player,
      legs: winsSet ? 0 : player.legs + (won ? 1 : 0),
      sets: player.sets + (winsSet && won ? 1 : 0),
      remaining: config.start, opened: config.in === 'single', legDarts: 0, last: null,
    }
  })
  if (winsMatch) return { ...state, players, winner }

  const setStarter = winsSet ? (state.setStarter + 1) % count : state.setStarter
  const legStarter = winsSet ? setStarter : (state.legStarter + 1) % count
  return {
    players, current: legStarter, legStarter, setStarter, winner: null,
    legNumber: winsSet ? 1 : state.legNumber + 1,
    setNumber: state.setNumber + (winsSet ? 1 : 0),
  }
}

export const replay = (config: X01Config, playerCount: number, visits: Visit[]) =>
  visits.reduce((state, visit) => applyVisit(state, visit, config), initialState(config, playerCount))

export const average = (points: number, darts: number) => (darts ? (points / darts) * 3 : 0)
