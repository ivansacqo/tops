import { useState } from 'react'
import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogFooter, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog'
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import { suggestCheckout } from '@/engine/checkout'
import type { Dart } from '@/engine/types'
import { checkTotal, playDarts, replay, type Visit } from '@/engine/x01'
import type { X01Match } from '@/storage/match'
import { gameName, t } from '@/strings'
import { DartPad, TotalPad } from './Pads'
import { PlayHeader } from './PlayHeader'
import { ResultDialog } from './ResultDialog'
import { Scores } from './Scores'
import { useWakeLock } from './useWakeLock'
import { x01Rows } from './x01Rows'

interface Props { match: X01Match; logo: string; onChange: (match: X01Match) => void; onLeave: () => void; onFinish: () => void }

export function MatchScreen({ match, logo, onChange, onLeave, onFinish }: Props) {
  const { config, names, visits, draft, entry } = match
  const [typed, setTyped] = useState('')
  const [notice, setNotice] = useState('')
  const [closing, setClosing] = useState<{ total: number; minDarts: number } | null>(null)
  useWakeLock()

  const state = replay(config, names.length, visits)
  const player = state.players[state.current]
  const turn = playDarts(player, draft, config)
  const over = state.winner !== null
  const route = over ? null : suggestCheckout(turn.remaining, config.out, 3 - draft.length, turn.opened ? 'single' : config.in)
  const preview = entry === 'total' && typed && player.remaining - Number(typed) >= 0 ? player.remaining - Number(typed) : null

  const type = (next: string) => {
    setTyped(next)
    setNotice('')
  }
  const commit = (visit: Visit) => {
    type('')
    setClosing(null)
    onChange({ ...match, visits: [...visits, visit], draft: [] })
  }
  const enterTotal = (total: number) => {
    const check = checkTotal(player, total, config)
    if (check.status === 'finish') return setClosing({ total, minDarts: check.minDarts })
    if (check.status === 'ok' || check.status === 'bust') return commit({ kind: 'total', total })
    setTyped('')
    setNotice(check.status === 'impossible' ? t.impossible(total) : t.noFinish(total))
  }
  const throwDart = (dart: Dart) => {
    const darts = [...draft, dart]
    if (playDarts(player, darts, config).over) commit({ kind: 'darts', darts })
    else onChange({ ...match, draft: darts })
  }
  const undo = () => {
    type('')
    if (draft.length) return onChange({ ...match, draft: draft.slice(0, -1) })
    const last = visits.at(-1)
    onChange({ ...match, visits: visits.slice(0, -1), draft: entry === 'darts' && last?.kind === 'darts' ? last.darts.slice(0, -1) : [] })
  }

  const hint = !turn.opened && !route ? t.needsOpening(config.in) : ''
  return (
    <main className="safe-area grid h-dvh grid-rows-[auto_minmax(0,1fr)_minmax(0,1.3fr)] gap-2 landscape:grid-cols-[minmax(0,1.35fr)_minmax(19rem,1fr)] landscape:grid-rows-[auto_minmax(0,1fr)]">
      <PlayHeader title={gameName(config.start, config.in, config.out)} logo={logo} onLeave={onLeave}>
        <GlassTabs aria-label={t.entry} className="roomy:[&_button]:text-base" value={entry} onValueChange={(value) => { type(''); onChange({ ...match, entry: value, draft: [] }) }}
          highlightClassName="bg-ink/25"
          options={[{ value: 'total', label: t.byTotal }, { value: 'darts', label: t.byDart }]} />
      </PlayHeader>

      <Scores state={state} names={names} config={config} live={turn.remaining} draft={draft} route={route} notice={notice || hint} showSlots={entry === 'darts'} />

      <div className="grid min-h-0 landscape:col-start-2 landscape:row-start-2">
        {entry === 'total'
          ? <TotalPad typed={typed} left={preview} canUndo={visits.length > 0} onType={type} onTotal={enterTotal} onBust={() => commit({ kind: 'bust' })} onUndo={undo} />
          : <DartPad canUndo={visits.length + draft.length > 0} onDart={throwDart} onUndo={undo} />}
      </div>

      <GlassDialog open={closing !== null} onOpenChange={(open) => !open && setClosing(null)}>
        <GlassDialogContent>
          <GlassDialogTitle>{t.whichDart}</GlassDialogTitle>
          <div className="flex gap-2">
            {closing && [1, 2, 3].filter((dart) => dart >= closing.minDarts).map((dart) => (
              <button key={dart} type="button" className="h-16 flex-1 rounded-2xl bg-accent px-1 font-score text-2xl font-bold text-accent-ink"
                onClick={() => commit({ kind: 'total', total: closing.total, closedWith: dart })}>{t.dart(dart)}</button>
            ))}
          </div>
          <GlassDialogFooter>
            <GlassDialogClose onClick={() => commit({ kind: 'bust' })}>{t.notClosed}</GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>

      <ResultDialog open={over} title={t.wins(names[state.winner ?? 0])} names={names} rows={x01Rows(state, config)} onFix={undo} onFinish={onFinish} />
    </main>
  )
}
