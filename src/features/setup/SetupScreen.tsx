import { Cancel01Icon, MinusSignIcon, PlusSignIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { useState, type ReactNode } from 'react'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import type { Rule } from '@/engine/types'
import { DEFAULT_X01, type X01Config } from '@/engine/x01'
import { RULE_LABEL, t } from '@/strings'

const STARTS = ['301', '501', '701', '1001']
const RULES = (['single', 'double', 'master'] as Rule[]).map((value) => ({ value, label: RULE_LABEL[value] }))
const square = 'grid size-12 shrink-0 place-items-center rounded-lg bg-key text-ink active:brightness-140 disabled:opacity-35'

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

export function SetupScreen({ initial, onStart, onResume }: {
  initial?: { config: X01Config; names: string[] }
  onStart: (config: X01Config, names: string[]) => void
  onResume?: () => void
}) {
  const [config, setConfig] = useState(initial?.config ?? DEFAULT_X01)
  const [names, setNames] = useState(initial?.names ?? ['', ''])
  const [custom, setCustom] = useState(!STARTS.includes(String(config.start)))
  const set = (change: Partial<X01Config>) => setConfig({ ...config, ...change })
  const valid = Number.isInteger(config.start) && config.start >= 101 && config.start <= 1001

  return (
    <form className="safe-area mx-auto grid h-dvh max-w-5xl grid-rows-[auto_minmax(0,1fr)_auto] gap-3 landscape:grid-cols-[auto_1fr] landscape:grid-rows-[auto_minmax(0,1fr)]"
      onSubmit={(event) => { event.preventDefault(); if (valid) onStart(config, names.map((name, i) => name.trim() || t.defaultPlayer(i + 1))) }}>
      <h1 className="score-digits px-2 pt-3 text-5xl landscape:self-center landscape:pt-0">Tops</h1>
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
          {names.length < 8 && <button type="button" className="h-12 rounded-lg bg-key text-lg font-semibold active:brightness-140" onClick={() => setNames([...names, ''])}>{t.addPlayer}</button>}
        </section>
      </div>
      <div className="flex flex-wrap justify-end gap-2 landscape:col-start-2 landscape:row-start-1">
        {onResume && <GlassButton size="lg" material="tinted" className="flex-1 bg-panel text-ink landscape:flex-none" onClick={onResume}>{t.resume}</GlassButton>}
        <GlassButton type="submit" size="lg" material="tinted" className="flex-1 bg-accent text-accent-ink landscape:flex-none" disabled={!valid}>{t.play}</GlassButton>
      </div>
    </form>
  )
}
