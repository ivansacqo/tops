import { replayGame, type Seat } from '@/engine/game'
import { rulesOf } from '@/engine/replay'
import { replay } from '@/engine/x01'
import type { Match } from '@/storage/match'
import { gameName, t } from '@/strings'
import type { ResultRow } from './ResultDialog'
import { VIEWS, type View } from './views'
import { x01Rows } from './x01Rows'

export function matchTitle(match: Match) {
  if (match.game === 'x01') return gameName(match.config.start, match.config.in, match.config.out)
  if (match.game === 'cricket' && match.config.variant === 'cutthroat') return t.cutthroat
  return t.games[match.game]
}

export function matchResult(match: Match): { winner: number | 'draw' | null; rows: ResultRow[] } {
  if (match.game === 'x01') {
    const state = replay(match.config, match.names.length, match.visits)
    return { winner: state.winner, rows: x01Rows(state, match.config) }
  }
  const state = replayGame(rulesOf(match), match.config, match.names.length, match.visits)
  const view = VIEWS[match.game] as unknown as View<{ legs: number }, Seat>
  return { winner: state.winner, rows: view.rows(state, match.config) }
}
