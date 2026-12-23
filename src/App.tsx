import { useEffect, useState } from 'react'
import { MatchScreen } from '@/features/play/MatchScreen'
import { SetupScreen } from '@/features/setup/SetupScreen'
import { clearMatch, loadMatch, saveMatch, type Match } from '@/storage/match'

export function App() {
  const [match, setMatch] = useState<Match | null>(null)
  const [playing, setPlaying] = useState(false)
  const [ready, setReady] = useState(false)

  // An interrupted match opens straight on the board: a reload must not cost anyone a throw.
  useEffect(() => {
    loadMatch().then((saved) => {
      if (saved) {
        setMatch(saved)
        setPlaying(true)
      }
    }).finally(() => setReady(true))
  }, [])

  const change = (next: Match) => {
    setMatch(next)
    void saveMatch(next)
  }
  if (!ready) return null
  if (match && playing) {
    return <MatchScreen match={match} onChange={change} onLeave={() => setPlaying(false)} onFinish={() => { void clearMatch(); setPlaying(false); setMatch({ ...match, visits: [], draft: [] }) }} />
  }
  return (
    <SetupScreen
      initial={match ?? undefined}
      onStart={(config, names) => { change({ config, names, visits: [], draft: [], entry: match?.entry ?? 'total' }); setPlaying(true) }}
      onResume={match && match.visits.length + match.draft.length > 0 ? () => setPlaying(true) : undefined}
    />
  )
}
