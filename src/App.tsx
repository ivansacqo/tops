import { useEffect, useState } from 'react'
import { ClubScreen } from '@/features/club/ClubScreen'
import { GameScreen } from '@/features/play/GameScreen'
import { MatchScreen } from '@/features/play/MatchScreen'
import { SetupScreen } from '@/features/setup/SetupScreen'
import { HistoryScreen } from '@/features/history/HistoryScreen'
import { mergeHistory } from '@/storage/backup'
import { onBackButton } from '@/platform'
import { DEFAULT_CLUB, logoOf, saveClub, savePlayers, type Club } from '@/storage/club'
import { clearMatch, saveHistory, saveMatch, type Finished, type Match } from '@/storage/match'
import { t } from '@/strings'
import { applyTheme } from '@/theme/apply'

export interface Saved { club?: Club; players: string[]; match?: Match; history: Finished[] }

export function App({ saved }: { saved: Saved }) {
  const [club, setClub] = useState(saved.club ?? DEFAULT_CLUB)
  const [players, setPlayers] = useState(saved.players)
  const [match, setMatch] = useState(saved.match)
  const [history, setHistory] = useState(saved.history)
  // An interrupted match opens straight on the board: a reload must not cost anyone a throw.
  const [screen, setScreen] = useState<'first' | 'club' | 'setup' | 'match' | 'history'>(saved.match ? 'match' : saved.club ? 'setup' : 'first')

  const keepPlayers = (names: string[]) => {
    setPlayers(names)
    void savePlayers(names)
  }
  const keepHistory = (next: Finished[]) => {
    setHistory(next)
    void saveHistory(next)
  }
  const keepClub = (next: Club) => {
    setClub(next)
    applyTheme(next.theme, next.accent)
    void saveClub(next)
    setScreen('setup')
  }
  const change = (next: Match) => {
    setMatch(next)
    void saveMatch(next)
  }

  useEffect(() => onBackButton(screen === 'first' || screen === 'setup' ? null : () => (screen === 'club' ? keepClub(club) : setScreen('setup'))))

  if (screen === 'match' && match) {
    const common = {
      logo: logoOf(club), onChange: change, onLeave: () => setScreen('setup'),
      onFinish: () => { keepHistory([{ ...match, finishedAt: Date.now() }, ...history]); void clearMatch(); setMatch({ ...match, visits: [], draft: [] }); setScreen('setup') },
    }
    return match.game === 'x01' ? <MatchScreen match={match} {...common} /> : <GameScreen match={match} {...common} />
  }
  if (screen === 'first' || screen === 'club') {
    // Skipping also counts as done, so the welcome shows once. It keeps the settings as they were.
    return <ClubScreen club={club} first={screen === 'first'} players={players} onPlayers={keepPlayers} onSave={keepClub} onCancel={() => keepClub(club)} />
  }
  if (screen === 'history') {
    return (
      <HistoryScreen club={club} players={players} history={history} onBack={() => setScreen('setup')}
        onDelete={(gone) => keepHistory(history.filter((other) => other !== gone))}
        onRestore={(backup) => {
          if (backup.club) keepClub(backup.club)
          keepPlayers([...new Set([...players, ...backup.players])].slice(0, 40))
          keepHistory(mergeHistory(history, backup.matches))
          setScreen('history')
        }} />
    )
  }
  return (
    <SetupScreen
      initial={match} club={club} players={players} onClub={() => setScreen('club')} onHistory={() => setScreen('history')}
      onStart={(chosen, names) => {
        const real = names.filter((name, i) => name !== t.defaultPlayer(i + 1))
        keepPlayers([...new Set([...real, ...players])].slice(0, 40))
        change({ ...chosen, names, startedAt: Date.now(), visits: [], draft: [], entry: match?.entry ?? 'total' })
        setScreen('match')
      }}
      onResume={match && match.visits.length + match.draft.length > 0 ? () => setScreen('match') : undefined}
    />
  )
}
