import { del, get, set } from 'idb-keyval'
import type { CricketConfig } from '@/engine/cricket'
import type { Dart } from '@/engine/types'
import { DEFAULT_X01, type Visit, type X01Config } from '@/engine/x01'

/** Every game with its settings. */
export interface Configs {
  x01: X01Config
  cricket: CricketConfig
}
export type GameId = keyof Configs
export type DartsGameId = Exclude<GameId, 'x01'>
export const DEFAULT_CONFIGS: Configs = {
  x01: DEFAULT_X01,
  cricket: { variant: 'standard', legs: 2 },
}

interface Base {
  names: string[]
  startedAt: number
  /** Darts of the turn still being entered. */
  draft: Dart[]
  /** How X01 is entered. Other games keep it, so the choice survives until the next X01 match. */
  entry: 'total' | 'darts'
}
export type X01Match = Base & { game: 'x01'; config: X01Config; visits: Visit[] }
export type GameMatch = { [G in DartsGameId]: Base & { game: G; config: Configs[G]; visits: Dart[][] } }[DartsGameId]
export type Match = X01Match | GameMatch

/** Matches saved before there were other games have no `game`. They are all X01. */
export const readMatch = (saved: Match | Omit<X01Match, 'game' | 'startedAt'> | undefined): Match | undefined =>
  saved && ('game' in saved ? saved : { ...saved, game: 'x01', startedAt: Date.now() })

const KEY = 'current-match'
export const loadMatch = async () => readMatch(await get(KEY))
export const saveMatch = (match: Match) => set(KEY, match)
export const clearMatch = () => del(KEY)

export type Chosen = { [G in GameId]: { game: G; config: Configs[G] } }[GameId]
