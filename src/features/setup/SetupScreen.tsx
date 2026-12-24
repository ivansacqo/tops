import { Cancel01Icon, ChartHistogramIcon, PaintBoardIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { useState, type ReactNode } from 'react'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { Backdrop } from '@/features/club/Backdrop'
import { logoOf, type Club } from '@/storage/club'
import { DEFAULT_CONFIGS, type Chosen, type Configs, type GameId } from '@/storage/match'
import { gameName, t } from '@/strings'
import { square } from './fields'
import { SETTINGS } from './settings'

const GAMES = Object.keys(DEFAULT_CONFIGS) as GameId[]

export function SetupScreen({ initial, club, players, onStart, onResume, onClub, onHistory }: {
  club: Club
  players: string[]
  onClub: () => void
  onHistory: () => void
  initial?: Chosen & { names: string[] }
  onStart: (chosen: Chosen, names: string[]) => void
  onResume?: () => void
}) {
  const [game, setGame] = useState<GameId>(initial?.game ?? 'x01')
  const [configs, setConfigs] = useState<Configs>({ ...DEFAULT_CONFIGS, ...(initial && { [initial.game]: initial.config }) })
  const [names, setNames] = useState(initial?.names ?? ['', ''])
  const { x01 } = configs
  const valid = game !== 'x01' || (Number.isInteger(x01.start) && x01.start >= 101 && x01.start <= 1001)
  const alone = game === 'killer' && names.length < 2
  // The game and its settings share the key, which TypeScript cannot follow through the lookup.
  const Settings = SETTINGS[game] as (props: { config: Configs[GameId]; names: string[]; set: (change: Partial<Configs[GameId]>) => void }) => ReactNode
  const finalNames = names.map((name, i) => name.trim() || t.defaultPlayer(i + 1))
  const clash = new Set(finalNames.map((name) => name.toLocaleLowerCase('hr'))).size < finalNames.length
  const spare = players.filter((name) => !names.some((used) => used.trim() === name))
  const addSaved = (name: string) => {
    const free = names.findIndex((used) => !used.trim())
    setNames(free < 0 ? [...names, name] : names.map((used, i) => (i === free ? name : used)))
  }

  return (
    <form className="safe-area relative isolate mx-auto grid h-dvh max-w-5xl grid-rows-[auto_minmax(0,1fr)_auto] gap-3 landscape:grid-cols-[minmax(0,1fr)_auto] landscape:grid-rows-[auto_minmax(0,auto)] landscape:content-center"
      onSubmit={(event) => { event.preventDefault(); if (valid && !clash && !alone) onStart({ game, config: configs[game] } as Chosen, finalNames) }}>
      <Backdrop club={club} />
      <header className="flex min-w-0 items-center gap-3 pl-2">
        <img src={logoOf(club)} alt="" className="size-14 shrink-0 object-contain landscape:size-12" />
        <h1 className="min-w-0 flex-1 truncate py-2 font-score text-4xl leading-none font-bold">{club.name || 'Tops'}</h1>
        <GlassButton size="lg" material="tinted" className="w-12 bg-panel !px-0 text-ink roomy:[&_svg]:size-6" aria-label={t.history} onClick={onHistory} icon={<HugeiconsIcon icon={ChartHistogramIcon} />} />
        <GlassButton size="lg" material="tinted" className="w-12 bg-panel !px-0 text-ink roomy:[&_svg]:size-6" aria-label={t.clubAndLook} onClick={onClub} icon={<HugeiconsIcon icon={PaintBoardIcon} />} />
      </header>
      <div className="relative grid min-h-0 content-start gap-3 overflow-y-auto landscape:col-span-2 landscape:row-start-2 landscape:grid-cols-2">
        <section className="flex flex-col gap-4 rounded-xl bg-panel p-4 [@media(min-width:900px)_and_(min-height:600px)]:landscape:min-h-[26.5rem]">
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t.game}>
            {GAMES.map((id) => (
              <button key={id} type="button" role="radio" aria-checked={game === id} onClick={() => setGame(id)}
                className={`pressable h-11 rounded-lg px-3.5 text-lg font-bold ${game === id ? 'bg-accent text-accent-ink' : 'bg-key'}`}>{id === 'x01' ? gameName(x01.start, x01.in, x01.out) : t.games[id]}</button>
            ))}
          </div>
          <Settings names={finalNames} config={configs[game]} set={(change) => setConfigs({ ...configs, [game]: { ...configs[game], ...change } })} />
        </section>
        <section className="flex flex-col gap-2 self-start rounded-xl landscape:self-stretch bg-panel p-4">
          <h2 className="text-lg font-medium">{t.players}</h2>
          {names.map((name, index) => (
            <div key={index} className="flex gap-2">
              <input aria-label={t.playerName(index + 1)} placeholder={t.defaultPlayer(index + 1)} value={name} maxLength={20} autoComplete="off" enterKeyHint="done"
                onChange={(event) => setNames(names.map((old, i) => (i === index ? event.target.value : old)))}
                className="h-12 min-w-0 flex-1 rounded-lg bg-page px-3 text-lg font-semibold placeholder:font-normal placeholder:text-ink/60" />
              {names.length > 1 && (
                <button type="button" className={square} aria-label={t.removePlayer(name || t.defaultPlayer(index + 1))} onClick={() => setNames(names.filter((_, i) => i !== index))}><HugeiconsIcon icon={Cancel01Icon} /></button>
              )}
            </div>
          ))}
          {alone && <p role="alert" className="text-base font-semibold">{t.needTwo}</p>}
          {clash && <p role="alert" className="text-base font-semibold">{t.sameName}</p>}
          {spare.length > 0 && (names.length < 8 || names.some((name) => !name.trim())) && (
            <div className="flex flex-wrap gap-2 py-1" role="group" aria-label={t.savedPlayers}>
              {spare.map((name) => <button key={name} type="button" onClick={() => addSaved(name)} className="pressable h-11 rounded-full bg-key px-4 text-base font-semibold">{name}</button>)}
            </div>
          )}
          {names.length < 8 && <button type="button" className="h-12 rounded-lg bg-key text-lg font-semibold pressable" onClick={() => setNames([...names, ''])}>{t.addPlayer}</button>}
        </section>
      </div>
      <div className="flex flex-wrap justify-end gap-2 landscape:col-start-2 landscape:row-start-1">
        {onResume && <GlassButton size="lg" material="tinted" className="flex-1 bg-panel text-ink landscape:flex-none roomy:text-lg" onClick={onResume}>{t.resume}</GlassButton>}
        <GlassButton type="submit" size="lg" material="tinted" className="flex-1 bg-accent text-accent-ink landscape:flex-none roomy:text-lg" disabled={!valid || clash || alone}>{t.play}</GlassButton>
      </div>
    </form>
  )
}
