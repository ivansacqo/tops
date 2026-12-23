import { del, get, set } from 'idb-keyval'
import type { Dart } from '@/engine/types'
import type { Visit, X01Config } from '@/engine/x01'

export interface Match {
  config: X01Config
  names: string[]
  visits: Visit[]
  /** Darts of the turn still being entered. */
  draft: Dart[]
  entry: 'total' | 'darts'
}
const KEY = 'current-match'
export const loadMatch = () => get<Match>(KEY)
export const saveMatch = (match: Match) => set(KEY, match)
export const clearMatch = () => del(KEY)
