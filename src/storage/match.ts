import { del, get, set } from 'idb-keyval'
import type { Bobs27Config } from '@/engine/bobs27'
import type { C121Config } from '@/engine/c121'
import type { ClockConfig } from '@/engine/clock'
import type { CricketConfig } from '@/engine/cricket'
import { randomNumbers, type KillerConfig } from '@/engine/killer'
import type { ShanghaiConfig } from '@/engine/shanghai'
import type { Dart } from '@/engine/types'
import { DEFAULT_X01, type Visit, type X01Config } from '@/engine/x01'

/** Every game with its settings. */
export interface Configs {
  x01: X01Config
  cricket: CricketConfig
  clock: ClockConfig
  shanghai: ShanghaiConfig
  killer: KillerConfig
  bobs27: Bobs27Config
  c121: C121Config
}
export type GameId = keyof Configs
export type DartsGameId = Exclude<GameId, 'x01'>
export const DEFAULT_CONFIGS: Configs = {
  x01: DEFAULT_X01,
  cricket: { variant: 'standard', legs: 2 },
  clock: { hit: 'any', legs: 1 },
  shanghai: { rounds: 7, legs: 1 },
  killer: { lives: 3, hit: 'double', numbers: randomNumbers(8), legs: 1 },
  bobs27: { legs: 1 },
  c121: { attempts: 10, miss: 'back', legs: 1 },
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

export type Finished = Match & { finishedAt: number }
/** Finished matches, newest first. */
export const loadHistory = async () => (await get<Finished[]>('history')) ?? []
export const saveHistory = (history: Finished[]) => set('history', history)
