import type { ComponentType } from 'react'
import { cricket, CRICKET_TARGETS, type CricketConfig, type CricketPlayer } from '@/engine/cricket'
import type { Game, GameState, Seat } from '@/engine/game'
import type { Dart, Multiplier } from '@/engine/types'
import type { Configs, DartsGameId } from '@/storage/match'
import { t } from '@/strings'
import { CricketBoard } from './CricketBoard'
import type { ResultRow } from './ResultDialog'

export interface PadKey { label: string; dart: Dart; /** Rows the key covers. */ tall?: number }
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
  title: (config: C) => string
  Board: ComponentType<Shown<C, P>>
  pad: (shown: Shown<C, P>) => { columns: number; keys: PadKey[] }
  rows: (state: GameState<P>, config: C) => ResultRow[]
}

const perTurn = ({ darts, hits }: { darts: number; hits: number }) => (darts ? ((hits / darts) * 3).toFixed(2) : '–')
const legsRow = (state: GameState<Seat>, config: { legs: number }): ResultRow[] => (config.legs > 1 ? [[t.legsShort, (i) => state.legs[i]]] : [])

const cricketView: View<CricketConfig, CricketPlayer> = {
  rules: cricket,
  title: ({ variant }) => (variant === 'standard' ? 'Cricket' : 'Cut-throat'),
  Board: CricketBoard,
  pad: () => ({
    columns: 7,
    keys: ([1, 2, 3] as Multiplier[]).flatMap((multiplier) => CRICKET_TARGETS.filter((segment) => segment !== 25 || multiplier < 3).map((segment) => ({
      dart: { segment, multiplier },
      label: segment === 25 ? (multiplier === 2 ? 'Bull' : '25') : ['', '', 'D', 'T'][multiplier] + segment,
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

export const VIEWS: { [G in DartsGameId]: View<Configs[G], never> } = { cricket: cricketView as never }
