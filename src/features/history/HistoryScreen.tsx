import { ArrowLeft01Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { useState } from 'react'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import { Backdrop } from '@/features/club/Backdrop'
import type { Backup } from '@/storage/backup'
import type { Club } from '@/storage/club'
import type { Finished } from '@/storage/match'
import { t } from '@/strings'
import { BackupPanel } from './BackupPanel'
import { MatchList } from './MatchList'
import { PlayerStatsPanel } from './PlayerStatsPanel'

interface Props {
  club: Club
  players: string[]
  history: Finished[]
  onBack: () => void
  onDelete: (match: Finished) => void
  onRestore: (backup: Backup) => void
}

export function HistoryScreen({ club, players, history, onBack, onDelete, onRestore }: Props) {
  const [tab, setTab] = useState<'matches' | 'players' | 'backup'>('matches')
  return (
    <main className="safe-area relative isolate mx-auto grid h-dvh max-w-5xl grid-rows-[auto_minmax(0,1fr)] gap-3">
      <Backdrop club={club} />
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <GlassButton size="lg" material="tinted" className="w-12 bg-panel !px-0 text-ink roomy:[&_svg]:size-6" aria-label={t.leave} onClick={onBack} icon={<HugeiconsIcon icon={ArrowLeft01Icon} />} />
        <h1 className="flex-1 font-score text-4xl leading-none font-bold">{t.history}</h1>
        <GlassTabs aria-label={t.history} className="roomy:[&_button]:text-base" highlightClassName="bg-ink/25" value={tab} onValueChange={setTab}
          options={[{ value: 'matches', label: t.matches }, { value: 'players', label: t.players }, { value: 'backup', label: t.backup }]} />
      </header>
      <div className="relative min-h-0 overflow-y-auto">
        {tab === 'matches' && <MatchList history={history} onDelete={onDelete} />}
        {tab === 'players' && <PlayerStatsPanel history={history} players={players} />}
        {tab === 'backup' && <BackupPanel club={club} players={players} history={history} onRestore={onRestore} />}
      </div>
    </main>
  )
}
