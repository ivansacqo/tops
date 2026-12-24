import { MinusSignIcon, PlusSignIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import type { ReactNode } from 'react'
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import { t } from '@/strings'

export const square = 'grid size-12 shrink-0 place-items-center rounded-lg bg-key text-ink pressable disabled:opacity-35 roomy:[&_svg]:size-6'

export function Row({ label, children }: { label: string; children: ReactNode }) {
  return <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2"><span className="text-lg font-medium">{label}</span>{children}</div>
}
export function Stepper({ label, value, max, onChange }: { label: string; value: number; max: number; onChange: (value: number) => void }) {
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
export function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }) {
  return <Row label={label}><GlassTabs aria-label={label} className="roomy:[&_button]:text-base" highlightClassName="bg-ink/25" value={value} onValueChange={onChange} options={options} /></Row>
}
