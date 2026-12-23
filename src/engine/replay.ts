import type { DartsGameId, GameMatch, Match } from '@/storage/match'
import { bobs27 } from './bobs27'
import { c121 } from './c121'
import { clock } from './clock'
import { cricket } from './cricket'
import { replayGame, type Game, type Seat } from './game'
import { killer } from './killer'
import { shanghai } from './shanghai'
import { replay } from './x01'

export const RULES = { cricket, clock, shanghai, killer, bobs27, c121 } satisfies Record<DartsGameId, unknown>

/** The match and its rules share the game, which TypeScript cannot follow through the lookup. */
export const rulesOf = (match: GameMatch) => RULES[match.game] as unknown as Game<{ legs: number }, Seat>

/** Who won, or null while the match is still on. */
export const winnerOf = (match: Match) =>
  match.game === 'x01'
    ? replay(match.config, match.names.length, match.visits).winner
    : replayGame(rulesOf(match), match.config, match.names.length, match.visits).winner
