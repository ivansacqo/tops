import type { ComponentType } from 'react'
import { cricket, CRICKET_TARGETS, type CricketConfig, type CricketPlayer } from '@/engine/cricket'
import type { Game, GameState, Seat } from '@/engine/game'
import { bobs27, type Bobs27Config, type Bobs27Player } from '@/engine/bobs27'
import { c121, C121_RULES, type C121Config, type C121Player } from '@/engine/c121'
import { suggestCheckout } from '@/engine/checkout'
import { BULL, clock, type ClockConfig, type ClockPlayer } from '@/engine/clock'
import { killer, type KillerConfig, type KillerPlayer } from '@/engine/killer'
import { roundTarget, shanghai, type ShanghaiConfig, type ShanghaiPlayer } from '@/engine/shanghai'
import { dartLabel, type Dart, type Multiplier } from '@/engine/types'
import type { Configs, DartsGameId } from '@/storage/match'
import { t } from '@/strings'
import { Cards, type CardData } from './Cards'
import { CricketBoard } from './CricketBoard'
import type { ResultRow } from './ResultDialog'
import { Slots } from './Slots'

export interface PadKey { label: string; /** Smaller text under the label. */ sub?: string; dart: Dart; /** Rows the key covers. */ tall?: number; /** Keeps its place but takes no presses. */ off?: boolean }
export interface Shown<C, P extends Seat> {
  /** The state with the darts of the current turn already counted. */
  state: GameState<P>
  draft: Dart[]
  config: C
  names: string[]
}
/** How a game entered dart by dart looks. Its rules live in the engine. */
export interface View<C extends { legs: number }, P extends Seat> {
  rules: Game<C, P>
  title: (shown: Shown<C, P>) => string
  Board: ComponentType<Shown<C, P>>
  /** Keys for the fields that count, or the whole board. */
  pad: (shown: Shown<C, P>) => { columns: number; keys: PadKey[] } | 'board'
  rows: (state: GameState<P>, config: C) => ResultRow[]
}

const perTurn = ({ darts, hits }: { darts: number; hits: number }) => (darts ? ((hits / darts) * 3).toFixed(2) : '–')
const legsRow = (state: GameState<Seat>, config: { legs: number }): ResultRow[] => (config.legs > 1 ? [[t.legsShort, (i) => state.legs[i]]] : [])

const cricketView: View<CricketConfig, CricketPlayer> = {
  rules: cricket,
  title: ({ config: { variant } }) => (variant === 'standard' ? 'Cricket' : 'Cut-throat'),
  Board: CricketBoard,
  pad: () => ({
    columns: 7,
    keys: ([1, 2, 3] as Multiplier[]).flatMap((multiplier) => CRICKET_TARGETS.filter((segment) => segment !== 25 || multiplier < 3).map((segment) => ({
      dart: { segment, multiplier },
      label: dartLabel({ segment, multiplier }),
      tall: segment === 25 && multiplier === 2 ? 2 : undefined,
    }))),
  }),
  rows: (state, config) => [
    ...legsRow(state, config),
    [t.points, (i) => state.players[i].points],
    [t.marksPerTurn, (i) => perTurn(state.tally[i])],
    [t.dartsThrown, (i) => state.tally[i].darts],
  ],
}

const percent = ({ darts, hits }: { darts: number; hits: number }) => (darts ? `${Math.round((hits / darts) * 100)} %` : '–')
const hitRows = (state: GameState<Seat>): ResultRow[] => [[t.hitRate, (i) => percent(state.tally[i])], [t.dartsThrown, (i) => state.tally[i].darts]]

/** A board of score cards, for games where one number per player says it all. */
function cards<C extends { legs: number }, P extends Seat>(card: (player: P, i: number, shown: Shown<C, P>) => Omit<CardData, 'name'>, route?: (player: P, darts: number) => Dart[] | null) {
  return function CardBoard(shown: Shown<C, P>) {
    const { state, draft, names, config } = shown
    const playing = state.winner === null
    const list = state.players.map((player, i) => {
      const won = config.legs > 1 ? `${t.legsShort} ${state.legs[i]}` : undefined
      return { name: names[i], top: won, sub: won, right: state.last[i]?.map(dartLabel).join(' '), ...card(player, i, shown) }
    })
    return <Cards cards={list} current={playing ? state.current : null} turn={<Slots thrown={draft} route={playing ? route?.(state.players[state.current], 3 - draft.length) : null} />} />
  }
}
const key = (segment: number, multiplier: Multiplier, sub?: string): PadKey => ({ dart: { segment, multiplier }, label: dartLabel({ segment, multiplier }), sub })
/** Single, double and treble of one number. The bull has no treble. */
const threeKeys = (segment: number) => {
  const keys = (segment === BULL ? [1, 2] : [1, 2, 3]).map((multiplier) => key(segment, multiplier as Multiplier))
  return { columns: keys.length, keys }
}

const clockView: View<ClockConfig, ClockPlayer> = {
  rules: clock,
  title: () => t.games.clock,
  Board: cards(({ target }, i, { state, config }) => ({
    big: dartLabel({ segment: target, multiplier: config.hit === 'double' || target === BULL ? 2 : 1 }),
    left: `${t.hits} ${percent(state.tally[i])}`,
  })),
  pad({ state, config }) {
    const { target } = state.players[state.current]
    if (config.hit === 'skip' && target !== BULL) return threeKeys(target)
    return { columns: 1, keys: [key(target, config.hit === 'double' || target === BULL ? 2 : 1)] }
  },
  rows: (state, config) => [...legsRow(state, config), [t.target, (i) => dartLabel({ segment: state.players[i].target, multiplier: state.players[i].target === BULL ? 2 : 1 })], ...hitRows(state)],
}

const shanghaiView: View<ShanghaiConfig, ShanghaiPlayer> = {
  rules: shanghai,
  title: ({ state }) => `${t.games.shanghai}: ${dartLabel({ segment: roundTarget(state.turns[state.current]), multiplier: 1 })}`,
  Board: cards(({ points, out }) => ({ big: points, faded: out })),
  pad: ({ state }) => threeKeys(roundTarget(state.turns[state.current])),
  rows: (state, config) => [...legsRow(state, config), [t.points, (i) => state.players[i].points], ...hitRows(state)],
}

function Lives({ left, all }: { left: number; all: number }) {
  return (
    <span className="inline-flex gap-1 align-middle" role="img" aria-label={t.livesLeft(left)}>
      {Array.from({ length: all }, (_, i) => <span key={i} className={`size-2.5 rounded-full border-2 border-current ${i < left ? 'bg-current' : 'opacity-40'}`} />)}
    </span>
  )
}
const killerView: View<KillerConfig, KillerPlayer> = {
  rules: killer,
  title: () => t.games.killer,
  Board: cards(({ number, lives, killer: armed, out }, i, { state, config }) => ({
    big: config.hit === 'double' ? `D${number}` : number,
    top: [config.legs > 1 && `${t.legsShort} ${state.legs[i]}`, out ? t.outBadge : armed && t.killerBadge].filter(Boolean).join('  '),
    left: <Lives left={lives} all={config.lives} />, sub: <Lives left={lives} all={config.lives} />, subStays: true, marked: armed && !out, faded: out,
  })),
  pad({ state, config, names }) {
    const keys = state.players.map((player, i) => ({ ...key(player.number, config.hit === 'double' ? 2 : 1, names[i]), off: player.out }))
    return { columns: 2, keys }
  },
  rows: (state, config) => [...legsRow(state, config), [t.lives, (i) => state.players[i].lives], [t.hits, (i) => state.tally[i].hits], [t.dartsThrown, (i) => state.tally[i].darts]],
}

const bobs27View: View<Bobs27Config, Bobs27Player> = {
  rules: bobs27,
  title: ({ state }) => `${t.games.bobs27}: ${dartLabel({ segment: roundTarget(state.turns[state.current]), multiplier: 2 })}`,
  Board: cards(({ points, out }, i, { state }) => ({ big: points, faded: out, top: out ? t.outBadge : undefined, left: `${t.hits} ${percent(state.tally[i])}` })),
  pad: ({ state }) => ({ columns: 1, keys: [key(roundTarget(state.turns[state.current]), 2)] }),
  rows: (state) => [[t.points, (i) => state.players[i].points], [t.doublesHit, (i) => state.tally[i].hits], ...hitRows(state)],
}

const c121View: View<C121Config, C121Player> = {
  rules: c121,
  title: ({ state, config }) => t.attemptOf(Math.min(state.players[state.current].attempt + 1, config.attempts), config.attempts),
  Board: cards(({ remaining, target, visit, best }, i, { state }) => ({
    big: remaining, top: `${t.target} ${target}`, sub: `${t.target} ${target}`, left: i === state.current ? t.turnOf(visit + 1, 3) : `${t.highest} ${best || '–'}`, right: undefined,
  }), ({ remaining }, darts) => suggestCheckout(remaining, C121_RULES.out, darts)),
  pad: () => 'board',
  rows: (state) => [[t.highest, (i) => state.players[i].best || '–'], [t.closedOut, (i) => state.tally[i].hits], [t.dartsThrown, (i) => state.tally[i].darts]],
}

const views = { cricket: cricketView, clock: clockView, shanghai: shanghaiView, killer: killerView, bobs27: bobs27View, c121: c121View }
export const VIEWS = views satisfies { [G in DartsGameId]: { rules: { deal: (config: Configs[G], count: number) => unknown } } }
