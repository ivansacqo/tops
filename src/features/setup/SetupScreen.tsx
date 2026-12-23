import { Cancel01Icon, MinusSignIcon, PaintBoardIcon, PlusSignIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { useState, type ReactNode } from 'react'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import type { Rule } from '@/engine/types'
import { DEFAULT_X01, type X01Config } from '@/engine/x01'
import { Backdrop } from '@/features/club/Backdrop'
import type { Club } from '@/storage/club'
import { RULE_LABEL, t } from '@/strings'

const STARTS = ['301', '501', '701', '1001']
const RULES = (['single', 'double', 'master'] as Rule[]).map((value) => ({ value, label: RULE_LABEL[value] }))
const square = 'grid size-12 shrink-0 place-items-center rounded-lg bg-key text-ink pressable disabled:opacity-35'

function Row({ label, children }: { label: string; children: ReactNode }) {
  return <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2"><span className="text-lg font-medium">{label}</span>{children}</div>
}
function Stepper({ label, value, max, onChange }: { label: string; value: number; max: number; onChange: (value: number) => void }) {
  return (
    <Row label={label}>
      <div className="flex items-center gap-2">
        <button type="button" className={square} aria-label={t.less(label)} disabled={value <= 1} onClick={() => onChange(value - 1)}><HugeiconsIcon icon={MinusSignIcon} /></button>
        <output className="w-10 text-center font-score text-3xl font-bold tabular-nums">{value}</output>
        <button type="button" className={square} aria-label={t.more(label)} disabled={value >= max} onClick={() => onChange(value + 1)}><HugeiconsIcon icon={PlusSignIcon} /></button>
      </div>
    </Row>
  )
}

export function SetupScreen({ initial, club, players, onStart, onResume, onClub }: {
  club: Club
  players: string[]
  onClub: () => void
  initial?: { config: X01Config; names: string[] }
  onStart: (config: X01Config, names: string[]) => void
  onResume?: () => void
}) {
  const [config, setConfig] = useState(initial?.config ?? DEFAULT_X01)
  const [names, setNames] = useState(initial?.names ?? ['', ''])
  const [custom, setCustom] = useState(!STARTS.includes(String(config.start)))
  const set = (change: Partial<X01Config>) => setConfig({ ...config, ...change })
  const valid = Number.isInteger(config.start) && config.start >= 101 && config.start <= 1001
  const finalNames = names.map((name, i) => name.trim() || t.defaultPlayer(i + 1))
  const clash = new Set(finalNames.map((name) => name.toLocaleLowerCase('hr'))).size < finalNames.length
  const spare = players.filter((name) => !names.some((used) => used.trim() === name))
  const addSaved = (name: string) => {
    const free = names.findIndex((used) => !used.trim())
    setNames(free < 0 ? [...names, name] : names.map((used, i) => (i === free ? name : used)))
  }

  return (
    <form className="safe-area relative isolate mx-auto grid h-dvh max-w-5xl grid-rows-[auto_minmax(0,1fr)_auto] gap-3 landscape:grid-cols-[minmax(0,1fr)_auto] landscape:grid-rows-[auto_minmax(0,1fr)]"
      onSubmit={(event) => { event.preventDefault(); if (valid && !clash) onStart(config, finalNames) }}>
      <Backdrop club={club} />
      <header className="flex min-w-0 items-center gap-3 pl-2">
        {club.logo && <img src={club.logo} alt="" className="size-14 shrink-0 object-contain landscape:size-12" />}
        <h1 className="min-w-0 flex-1 truncate py-2 font-score text-4xl leading-none font-bold">{club.name || 'Tops'}</h1>
        <GlassButton size="lg" material="tinted" className="w-12 bg-panel !px-0 text-ink" aria-label={t.clubAndLook} onClick={onClub} icon={<HugeiconsIcon icon={PaintBoardIcon} />} />
      </header>
      <div className="relative grid min-h-0 content-start gap-3 overflow-y-auto landscape:col-span-2 landscape:row-start-2 landscape:grid-cols-2">
        <section className="flex flex-col gap-4 rounded-xl bg-panel p-4">
          <Row label={t.start}>
            <GlassTabs aria-label={t.start} highlightClassName="bg-ink/25" value={custom ? 'other' : String(config.start)}
              onValueChange={(value) => { setCustom(value === 'other'); if (value !== 'other') set({ start: Number(value) }) }}
              options={[...STARTS.map((value) => ({ value, label: value })), { value: 'other', label: t.other }]} />
          </Row>
          {custom && (
            <label className="flex items-center justify-between gap-4 text-base">
              {t.otherStart}
              <input type="number" inputMode="numeric" min={101} max={1001} required value={config.start || ''} onChange={(event) => set({ start: Number(event.target.value) })}
                className="h-12 w-28 shrink-0 rounded-lg bg-page px-3 text-right font-score text-3xl font-bold" />
            </label>
          )}
          <Row label={t.in}><GlassTabs aria-label={t.in} highlightClassName="bg-ink/25" value={config.in} onValueChange={(value) => set({ in: value })} options={RULES} /></Row>
          <Row label={t.out}><GlassTabs aria-label={t.out} highlightClassName="bg-ink/25" value={config.out} onValueChange={(value) => set({ out: value })} options={RULES} /></Row>
          <Stepper label={config.sets > 1 ? t.legs : t.legsOnly} value={config.legs} max={15} onChange={(legs) => set({ legs })} />
          <Stepper label={t.sets} value={config.sets} max={9} onChange={(sets) => set({ sets })} />
        </section>
        <section className="flex flex-col gap-2 self-start rounded-xl bg-panel p-4">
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
        {onResume && <GlassButton size="lg" material="tinted" className="flex-1 bg-panel text-ink landscape:flex-none" onClick={onResume}>{t.resume}</GlassButton>}
        <GlassButton type="submit" size="lg" material="tinted" className="flex-1 bg-accent text-accent-ink landscape:flex-none" disabled={!valid || clash}>{t.play}</GlassButton>
      </div>
    </form>
  )
}
