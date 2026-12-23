import type { Dart } from './types'

/** What the games entered dart by dart share: turns, legs, the winner and undo by replay. */
export interface Seat {
  /** Out of the leg, so the turn skips this player. */
  out: boolean
}
export interface Leg<P extends Seat> {
  players: P[]
  current: number
  /** Turns each player has finished in this leg. */
  turns: number[]
}
export interface Played<P extends Seat> {
  players: P[]
  /** Darts that counted, for the statistics. */
  hits: number
  /** The turn ended before the third dart. */
  over?: boolean
  /** The same player throws again. */
  stay?: boolean
  winner?: number | 'draw'
}
export interface Game<C extends { legs: number }, P extends Seat> {
  deal: (config: C, count: number) => P[]
  /** Plays darts from the start of a turn. `done` is false while the turn is still being entered. */
  play: (leg: Leg<P>, darts: Dart[], config: C, done: boolean) => Played<P>
}
export interface GameState<P extends Seat> extends Leg<P> {
  legs: number[]
  starter: number
  legNumber: number
  winner: number | 'draw' | null
  /** The last turn of each player in this leg. */
  last: (Dart[] | null)[]
  tally: { darts: number; hits: number }[]
}

/** Whether the turn being played is the last of its round. */
export const roundEnds = <P extends Seat>({ turns, current }: Leg<P>, players: P[]) =>
  players.every((player, i) => i === current || player.out || turns[i] > turns[current])

const fresh = <C extends { legs: number }, P extends Seat>(game: Game<C, P>, config: C, count: number, starter: number) => ({
  players: game.deal(config, count), current: starter, starter,
  turns: Array<number>(count).fill(0), last: Array<Dart[] | null>(count).fill(null),
})

/** The turn as it stands with the darts entered so far. */
export function live<C extends { legs: number }, P extends Seat>(game: Game<C, P>, state: GameState<P>, darts: Dart[], config: C) {
  const played = game.play(state, darts, config, false)
  return { ...played, over: darts.length >= 3 || Boolean(played.over) || played.winner !== undefined }
}

/** A turn with fewer than three darts counts the rest as misses, unless the game ended it. */
export function applyTurn<C extends { legs: number }, P extends Seat>(game: Game<C, P>, state: GameState<P>, darts: Dart[], config: C): GameState<P> {
  if (state.winner !== null) return state
  const { current } = state
  const count = state.players.length
  const { players, hits, stay, winner } = game.play(state, darts, config, true)
  const cut = game.play(state, darts, config, false)
  const thrown = cut.over || cut.winner !== undefined ? darts.length : 3
  const tally = state.tally.map((sum, i) => (i === current ? { darts: sum.darts + thrown, hits: sum.hits + hits } : sum))
  const last = state.last.map((turn, i) => (i === current ? darts : turn))
  const turns = state.turns.map((turn, i) => (i === current && !stay ? turn + 1 : turn))

  if (winner === undefined) {
    let next = current
    if (!stay) do next = (next + 1) % count; while (players[next].out && next !== current)
    return { ...state, players, tally, last, turns, current: next }
  }
  const legs = state.legs.map((won, i) => won + (i === winner ? 1 : 0))
  if (winner === 'draw' || legs[winner] >= config.legs) return { ...state, players, tally, last, turns, legs, winner }
  return { ...state, legs, tally, legNumber: state.legNumber + 1, ...fresh(game, config, count, (state.starter + 1) % count) }
}

export function replayGame<C extends { legs: number }, P extends Seat>(game: Game<C, P>, config: C, count: number, visits: Dart[][]) {
  const start: GameState<P> = {
    ...fresh(game, config, count, 0), legs: Array<number>(count).fill(0), legNumber: 1, winner: null,
    tally: Array.from({ length: count }, () => ({ darts: 0, hits: 0 })),
  }
  return visits.reduce((state, darts) => applyTurn(game, state, darts, config), start)
}
