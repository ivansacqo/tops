import { useState, type ReactNode } from 'react'
import { randomNumbers } from '@/engine/killer'
import type { Rule } from '@/engine/types'
import type { Configs, GameId } from '@/storage/match'
import { RULE_LABEL, t } from '@/strings'
import { Choice, Stepper } from './fields'

const STARTS = ['301', '501', '701', '1001']
const RULES = (['single', 'double', 'master'] as Rule[]).map((value) => ({ value, label: RULE_LABEL[value] }))

export interface SettingsProps<G extends GameId> { config: Configs[G]; names: string[]; set: (change: Partial<Configs[G]>) => void }

function X01Settings({ config, set }: SettingsProps<'x01'>) {
  const [custom, setCustom] = useState(!STARTS.includes(String(config.start)))
  return (
    <>
      <Choice label={t.start} value={custom ? 'other' : String(config.start)} options={[...STARTS.map((value) => ({ value, label: value })), { value: 'other', label: t.other }]}
        onChange={(value) => { setCustom(value === 'other'); if (value !== 'other') set({ start: Number(value) }) }} />
      {custom && (
        <label className="flex items-center justify-between gap-4 text-base">
          {t.otherStart}
          <input type="number" inputMode="numeric" min={101} max={1001} required value={config.start || ''} onChange={(event) => set({ start: Number(event.target.value) })}
            className="h-12 w-28 shrink-0 rounded-lg bg-page px-3 text-right font-score text-3xl font-bold" />
        </label>
      )}
      <Choice label={t.in} value={config.in} options={RULES} onChange={(value) => set({ in: value })} />
      <Choice label={t.out} value={config.out} options={RULES} onChange={(value) => set({ out: value })} />
      <Stepper label={config.sets > 1 ? t.legs : t.legsOnly} value={config.legs} max={15} onChange={(legs) => set({ legs })} />
      <Stepper label={t.sets} value={config.sets} max={9} onChange={(sets) => set({ sets })} />
    </>
  )
}

const Rules = ({ children }: { children: string }) => <p className="text-base leading-snug text-pretty">{children}</p>

function CricketSettings({ config, set }: SettingsProps<'cricket'>) {
  return (
    <>
      <Rules>{t.rules[config.variant === 'standard' ? 'cricket' : 'cutthroat']}</Rules>
      <Choice label={t.variant} value={config.variant} options={[{ value: 'standard', label: t.standard }, { value: 'cutthroat', label: t.cutthroat }]} onChange={(variant) => set({ variant })} />
      <Stepper label={t.legsOnly} value={config.legs} max={15} onChange={(legs) => set({ legs })} />
    </>
  )
}

const legsStepper = (legs: number, set: (change: { legs: number }) => void) => <Stepper label={t.legsOnly} value={legs} max={15} onChange={(value) => set({ legs: value })} />

function ClockSettings({ config, set }: SettingsProps<'clock'>) {
  return (
    <>
      <Rules>{t.rules[({ any: 'clockAny', skip: 'clockSkip', double: 'clockDouble' } as const)[config.hit]]}</Rules>
      <Choice label={t.counts} value={config.hit} options={[{ value: 'any', label: t.anyPart }, { value: 'skip', label: t.skipping }, { value: 'double', label: t.doublesOnly }]} onChange={(hit) => set({ hit })} />
      {legsStepper(config.legs, set)}
    </>
  )
}

function ShanghaiSettings({ config, set }: SettingsProps<'shanghai'>) {
  return (
    <>
      <Rules>{t.rules.shanghai}</Rules>
      <Choice label={t.rounds} value={String(config.rounds)} options={['7', '10', '20'].map((value) => ({ value, label: value }))} onChange={(rounds) => set({ rounds: Number(rounds) })} />
      {legsStepper(config.legs, set)}
    </>
  )
}

function KillerSettings({ config, set, names }: SettingsProps<'killer'>) {
  const { numbers } = config
  // Two players cannot share a number, so taking one that is in use swaps them.
  const give = (index: number, number: number) => set({ numbers: numbers.map((old, i) => (i === index ? number : old === number ? numbers[index] : old)) })
  return (
    <>
      <Rules>{t.rules[config.hit === 'double' ? 'killerDouble' : 'killerAny']}</Rules>
      <Choice label={t.counts} value={config.hit} options={[{ value: 'double', label: t.doublesOnly }, { value: 'any', label: t.anyPart }]} onChange={(hit) => set({ hit })} />
      <Stepper label={t.lives} value={config.lives} max={7} onChange={(lives) => set({ lives })} />
      {legsStepper(config.legs, set)}
      <div className="flex flex-col gap-2">
        <h2 className="text-lg font-medium">{t.numbers}</h2>
        <div className="grid grid-cols-2 gap-2">
          {names.map((name, i) => (
            <label key={i} className="flex h-12 min-w-0 items-center gap-2 rounded-lg bg-page pl-3 text-base font-semibold">
              <span className="min-w-0 flex-1 truncate">{name}</span>
              <select aria-label={t.numberOf(name)} value={numbers[i]} onChange={(event) => give(i, Number(event.target.value))} className="h-12 rounded-lg bg-key px-2 font-score text-2xl font-bold text-ink">
                {Array.from({ length: 20 }, (_, n) => <option key={n} value={n + 1}>{n + 1}</option>)}
              </select>
            </label>
          ))}
        </div>
        <button type="button" className="pressable h-12 rounded-lg bg-key text-lg font-semibold" onClick={() => set({ numbers: randomNumbers(8) })}>{t.redraw}</button>
      </div>
    </>
  )
}

function C121Settings({ config, set }: SettingsProps<'c121'>) {
  return (
    <>
      <Rules>{t.rules.c121}</Rules>
      <Choice label={t.afterMiss} value={config.miss} options={[{ value: 'back', label: t.backTo121 }, { value: 'down', label: t.oneDown }]} onChange={(miss) => set({ miss })} />
      <Stepper label={t.attempts} value={config.attempts} max={30} onChange={(attempts) => set({ attempts })} />
    </>
  )
}

export const SETTINGS: { [G in GameId]: (props: SettingsProps<G>) => ReactNode } = {
  x01: X01Settings, cricket: CricketSettings, clock: ClockSettings, shanghai: ShanghaiSettings, killer: KillerSettings,
  bobs27: () => <Rules>{t.rules.bobs27}</Rules>, c121: C121Settings,
}
