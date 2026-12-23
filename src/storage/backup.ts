import { winnerOf } from '@/engine/replay'
import { THEMES } from '@/theme/themes'
import type { Club } from './club'
import { DEFAULT_CONFIGS, type Finished } from './match'

export interface Backup { club?: Club; players: string[]; matches: Finished[] }
const VERSION = 1

export const writeBackup = ({ club, players, matches }: Backup) => JSON.stringify({ app: 'tops', version: VERSION, club, players, matches })

const isNames = (value: unknown): value is string[] => Array.isArray(value) && value.every((name) => typeof name === 'string' && name.length <= 60)

function isClub(club: Club) {
  return typeof club.name === 'string' && Object.hasOwn(THEMES, club.theme) && ['plain', 'board', 'logo'].includes(club.backdrop)
    && [club.accent, club.logoColour].every((colour) => colour === undefined || /^#[0-9A-F]{6}$/i.test(colour))
    && (club.logo === undefined || /^data:image\//.test(club.logo))
}
function isMatch(match: Finished) {
  return Object.hasOwn(DEFAULT_CONFIGS, match.game) && isNames(match.names) && match.names.length >= 1 && match.names.length <= 8
    && Number.isFinite(match.startedAt) && Number.isFinite(match.finishedAt) && winnerOf(match) !== null
}

/** Reads a backup file. Throws unless all of it can be used, so nothing is ever restored by half. */
export function readBackup(text: string): Backup {
  const data = JSON.parse(text)
  if (data?.app !== 'tops' || data.version !== VERSION) throw new Error('Not a Tops backup')
  const { club, players, matches } = data as Backup
  if ((club && !isClub(club)) || !isNames(players) || !Array.isArray(matches) || !matches.every(isMatch)) throw new Error('Damaged backup')
  return { club, players, matches }
}

/** Restoring adds what is missing, so matches already on this device stay. */
export function mergeHistory(here: Finished[], restored: Finished[]) {
  const known = new Set(here.map((match) => match.startedAt))
  return [...here, ...restored.filter((match) => !known.has(match.startedAt))].sort((a, b) => b.startedAt - a.startedAt)
}
