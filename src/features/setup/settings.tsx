import { useState } from 'react'
import type { Rule } from '@/engine/types'
import type { Configs, GameId } from '@/storage/match'
import { RULE_LABEL, t } from '@/strings'
import { Choice, Stepper } from './fields'

const STARTS = ['301', '501', '701', '1001']
const RULES = (['single', 'double', 'master'] as Rule[]).map((value) => ({ value, label: RULE_LABEL[value] }))

export interface SettingsProps<G extends GameId> { config: Configs[G]; set: (change: Partial<Configs[G]>) => void }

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

export const SETTINGS: { [G in GameId]: (props: SettingsProps<G>) => React.ReactNode } = { x01: X01Settings, cricket: CricketSettings }
