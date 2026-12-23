import { live, replayGame, type Seat } from '@/engine/game'
import type { Dart } from '@/engine/types'
import type { GameMatch } from '@/storage/match'
import { t } from '@/strings'
import { DartPad, GamePad } from './Pads'
import { PlayHeader } from './PlayHeader'
import { ResultDialog } from './ResultDialog'
import { useWakeLock } from './useWakeLock'
import { VIEWS, type View } from './views'

interface Props { match: GameMatch; logo?: string; onChange: (match: GameMatch) => void; onLeave: () => void; onFinish: () => void }

/** Every game entered dart by dart. X01 has its own screen, as it also takes totals. */
export function GameScreen({ match, logo, onChange, onLeave, onFinish }: Props) {
  const { names, visits, draft } = match
  // The match and its view share the game, which TypeScript cannot follow through the lookup.
  const view = VIEWS[match.game] as unknown as View<{ legs: number }, Seat>
  const { config } = match as { config: { legs: number } }
  useWakeLock()

  const state = replayGame(view.rules, config, names.length, visits)
  const { players } = live(view.rules, state, draft, config)
  const shown = { state: { ...state, players }, draft, config, names }

  const commit = (darts: Dart[]) => onChange({ ...match, visits: [...visits, darts], draft: [] })
  const throwDart = (dart: Dart) => {
    const darts = [...draft, dart]
    if (live(view.rules, state, darts, config).over) commit(darts)
    else onChange({ ...match, draft: darts })
  }
  const undo = () => {
    if (draft.length) return onChange({ ...match, draft: draft.slice(0, -1) })
    const last = visits.at(-1)
    if (!last) return
    const before = replayGame(view.rules, config, names.length, visits.slice(0, -1))
    // A turn passed on early gets back all its darts; a full one loses the last.
    const whole = live(view.rules, before, last, config).over
    onChange({ ...match, visits: visits.slice(0, -1), draft: whole ? last.slice(0, -1) : last })
  }

  const { winner } = state
  const pad = view.pad(shown)
  const canUndo = visits.length + draft.length > 0
  return (
    <main className="safe-area grid h-dvh grid-rows-[auto_minmax(0,1fr)_minmax(0,1fr)] gap-2 landscape:grid-cols-[minmax(0,1.35fr)_minmax(19rem,1fr)] landscape:grid-rows-[auto_minmax(0,1fr)]">
      <PlayHeader title={view.title(shown)} logo={logo} onLeave={onLeave} />
      <view.Board {...shown} />
      <div className="grid min-h-0 landscape:col-start-2 landscape:row-start-2">
        {pad === 'board'
          ? <DartPad canUndo={canUndo} onDart={throwDart} onUndo={undo} />
          : <GamePad {...pad} canUndo={canUndo} onDart={throwDart} onNext={() => commit(draft)} onUndo={undo} />}
      </div>
      <ResultDialog open={winner !== null} names={names} rows={view.rows(state, config)} onFix={undo} onFinish={onFinish}
        title={names.length === 1 ? t.finished : typeof winner === 'number' ? t.wins(names[winner]) : t.draw} />
    </main>
  )
}
