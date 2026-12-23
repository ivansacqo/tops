import { get, set } from 'idb-keyval'
import type { ThemeId } from '@/theme/themes'

export type Backdrop = 'plain' | 'board' | 'logo'
export interface Club {
  name: string
  logo?: string
  /** Main colour found in the logo, offered as the club colour. */
  logoColour?: string
  theme: ThemeId
  accent?: string
  backdrop: Backdrop
}
export const DEFAULT_CLUB: Club = { name: '', theme: 'ploca', backdrop: 'board' }

/** Undefined until the first run is finished or skipped. */
export const loadClub = () => get<Club>('club')
export const saveClub = (club: Club) => set('club', club)
export const loadPlayers = async () => (await get<string[]>('players')) ?? []
export const savePlayers = (names: string[]) => set('players', names)

/** The logo of the club always comes first. Tops shows its own only where there is none. */
export const logoOf = (club: Club) => club.logo ?? '/icon.svg'
