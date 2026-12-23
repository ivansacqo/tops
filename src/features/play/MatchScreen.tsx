import { ArrowLeft01Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { useState } from 'react'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogFooter, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog'
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import { suggestCheckout } from '@/engine/checkout'
import { dartLabel, type Dart } from '@/engine/types'
import { average, checkTotal, playDarts, replay, type Visit } from '@/engine/x01'
import type { Match } from '@/storage/match'
import { t } from '@/strings'
import { Board } from './Board'
import { DartPad, TotalPad } from './Pads'
import { Scores } from './Scores'
import { useWakeLock } from './useWakeLock'

interface Props { match: Match; onChange: (match: Match) => void; onLeave: () => void; onFinish: () => void }

export function MatchScreen({ match, onChange, onLeave, onFinish }: Props) {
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
    <main className="safe-area grid h-dvh grid-rows-[auto_minmax(0,1.15fr)_minmax(4.5rem,0.6fr)_minmax(13.5rem,1.35fr)] gap-2 landscape:grid-cols-[minmax(0,1.35fr)_minmax(19rem,1fr)] landscape:grid-rows-[auto_minmax(0,1.5fr)_minmax(5rem,1fr)]">
      <header className="flex items-center justify-between gap-2 landscape:col-span-2">
        <GlassButton material="tinted" className="w-10 bg-panel !px-0 text-ink" aria-label={t.leave} onClick={onLeave} icon={<HugeiconsIcon icon={ArrowLeft01Icon} />} />
        <h1 className="truncate font-score text-2xl font-bold">
          {config.start} {t.out.toLowerCase()} {config.out}
        </h1>
        <GlassTabs aria-label={t.entry} value={entry} onValueChange={(value) => { type(''); onChange({ ...match, entry: value, draft: [] }) }}
          highlightClassName="bg-ink/25"
          options={[{ value: 'total', label: t.byTotal }, { value: 'darts', label: t.byDart }]} />
      </header>

      <Scores state={state} names={names} config={config} live={turn.remaining} />

      <section className="flex min-h-0 items-stretch gap-3 overflow-hidden rounded-xl bg-panel p-2">
        <Board route={route} className="aspect-square h-full shrink-0" />
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
          {entry === 'darts' ? (
            <p className="flex gap-1.5 font-score text-3xl leading-none font-bold">
              {[0, 1, 2].map((slot) => (
                <span key={slot} className={`grid h-9 min-w-0 flex-1 place-items-center rounded-md ${draft[slot] ? 'bg-ink text-page' : 'bg-page'}`}>{draft[slot] ? dartLabel(draft[slot]) : ''}</span>
              ))}
            </p>
          ) : (
            <p className="flex items-baseline gap-2">
              {typed ? <span className="font-score text-4xl leading-none font-bold tabular-nums">{typed}</span> : <span className="truncate text-lg font-medium">{t.throwing(names[state.current])}</span>}
              {preview !== null && <span className="text-lg font-medium">{t.left(preview)}</span>}
            </p>
          )}
          <p role="status" className="min-h-6 text-base leading-tight font-semibold text-balance">
            {notice || hint || (route && <span className="font-score text-3xl leading-none font-bold tracking-wide">{route.map(dartLabel).join('  ')}</span>)
              || (turn.remaining <= 170 && !over ? t.noFinishNow : '')}
          </p>
        </div>
      </section>

      <div className="grid min-h-0 landscape:col-start-2 landscape:row-span-2 landscape:row-start-2">
        {entry === 'total'
          ? <TotalPad typed={typed} canUndo={visits.length > 0} onType={type} onTotal={enterTotal} onBust={() => commit({ kind: 'bust' })} onUndo={undo} />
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

      <GlassDialog open={over} dismissible={false}>
        <GlassDialogContent>
          <GlassDialogTitle>{t.wins(names[state.winner ?? 0])}</GlassDialogTitle>
          <table className="w-full text-left text-base tabular-nums">
            <thead><tr><td />{names.map((name, i) => <th key={i} className="max-w-20 truncate py-1 pl-2 text-right font-bold">{name}</th>)}</tr></thead>
            <tbody>
              {([
                [config.sets > 1 ? t.setsShort : t.legsShort, (p) => (config.sets > 1 ? p.sets : p.legs)],
                [t.average, (p) => average(p.stats.points, p.stats.darts).toFixed(1)],
                [t.first9, (p) => average(p.stats.first9Points, p.stats.first9Darts).toFixed(1)],
                ['180', (p) => p.stats.tons[180]],
                [t.highFinish, (p) => p.stats.highFinish || '–'],
                [t.bestLeg, (p) => p.stats.bestLeg ?? '–'],
              ] as [string, (p: typeof player) => string | number][]).map(([label, value]) => (
                <tr key={label}><th scope="row" className="py-1 font-medium">{label}</th>{state.players.map((p, i) => <td key={i} className="pl-2 text-right font-bold">{value(p)}</td>)}</tr>
              ))}
            </tbody>
          </table>
          <GlassDialogFooter>
            <GlassDialogClose onClick={undo}>{t.fix}</GlassDialogClose>
            <GlassDialogClose variant="solid" className="!bg-accent !text-accent-ink" onClick={onFinish}>{t.newMatch}</GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </main>
  )
}
