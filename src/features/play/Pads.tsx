import { ArrowTurnBackwardIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { useState, type ButtonHTMLAttributes } from 'react'
import { MISS, type Dart, type Multiplier } from '@/engine/types'
import { t } from '@/strings'
import type { PadKey } from './views'

function EraseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7zM11.5 9.5l5 5M16.5 9.5l-5 5" />
    </svg>
  )
}

// Plain buttons on purpose: they answer the press at once and stay readable at arm's length.
function Key({ className = '', tone = 'key', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'key' | 'soft' | 'main' | 'on' }) {
  const tones = { key: 'bg-key text-ink', soft: 'bg-panel text-ink', main: 'bg-ink text-page', on: 'bg-accent text-accent-ink' }
  return (
    <button type="button"
      className={`grid min-h-0 min-w-0 place-items-center rounded-lg font-score text-[1.75rem] leading-none font-bold tabular-nums pressable disabled:opacity-35 ${tones[tone]} ${className}`}
      {...rest} />
  )
}

interface TotalPadProps { typed: string; /** What the typed total would leave. */ left: number | null; canUndo: boolean; onType: (typed: string) => void; onTotal: (total: number) => void; onBust: () => void; onUndo: () => void }

export function TotalPad({ typed, left, canUndo, onType, onTotal, onBust, onUndo }: TotalPadProps) {
  const digit = (n: number) => (
    <Key key={n} className="text-[2.75rem]" onClick={() => typed.length < 3 && onType(String(Number(typed + n)))}>{n}</Key>
  )
  const quick = (n: number) => <Key key={`q${n}`} tone="soft" onClick={() => onTotal(n)}>{n}</Key>
  return (
    <div className="grid min-h-0 grid-cols-5 grid-rows-4 gap-1.5">
      {quick(45)}{[1, 2, 3].map(digit)}{quick(100)}
      {quick(60)}{[4, 5, 6].map(digit)}{quick(140)}
      {quick(85)}{[7, 8, 9].map(digit)}{quick(180)}
      {typed
        ? <Key tone="soft" aria-label={t.erase} onClick={() => onType(typed.slice(0, -1))}><EraseIcon /></Key>
        : <Key tone="soft" aria-label={t.undo} disabled={!canUndo} onClick={onUndo}><HugeiconsIcon icon={ArrowTurnBackwardIcon} /></Key>}
      <Key tone="soft" onClick={onBust}>{t.bust}</Key>
      {digit(0)}
      <Key tone="main" className="col-span-2" disabled={!typed} onClick={() => onTotal(Number(typed))}>
        {typed ? (
          <span className="flex flex-col items-center gap-1">
            <span className="text-[2.5rem] leading-[0.8]"><span className="sr-only">{t.confirm} </span>{typed}</span>
            {left !== null && <span className="font-sans text-sm leading-none font-semibold">{t.left(left)}</span>}
          </span>
        ) : t.confirm}
      </Key>
    </div>
  )
}

export function DartPad({ canUndo, onDart, onUndo }: { canUndo: boolean; onDart: (dart: Dart) => void; onUndo: () => void }) {
  const [multiplier, setMultiplier] = useState<Multiplier>(1)
  const throwDart = (dart: Dart) => {
    onDart(dart)
    setMultiplier(1)
  }
  const toggle = (value: Multiplier, label: string) => (
    <Key tone={multiplier === value ? 'on' : 'soft'} className="col-span-2" aria-pressed={multiplier === value}
      onClick={() => setMultiplier(multiplier === value ? 1 : value)}>{label}</Key>
  )
  return (
    <div className="grid min-h-0 grid-cols-7 grid-rows-4 gap-1.5">
      {Array.from({ length: 20 }, (_, i) => i + 1).map((segment) => (
        <Key key={segment} onClick={() => throwDart({ segment, multiplier })}>{['', '', 'D', 'T'][multiplier] + segment}</Key>
      ))}
      <Key disabled={multiplier === 3} onClick={() => throwDart({ segment: 25, multiplier })}>{multiplier === 2 ? 'Bull' : '25'}</Key>
      {toggle(2, 'Double')}
      {toggle(3, 'Triple')}
      <Key tone="soft" className="col-span-2" onClick={() => throwDart(MISS)}>{t.miss}</Key>
      <Key tone="soft" aria-label={t.undo} disabled={!canUndo} onClick={onUndo}><HugeiconsIcon icon={ArrowTurnBackwardIcon} /></Key>
    </div>
  )
}

/** Keys for just the fields that matter in the game being played. */
export function GamePad({ columns, keys, canUndo, onDart, onNext, onUndo }: { columns: number; keys: PadKey[]; canUndo: boolean; onDart: (dart: Dart) => void; onNext: () => void; onUndo: () => void }) {
  const size = keys.length <= 3 ? 'text-[clamp(3rem,18vmin,7rem)]' : keys.length <= 8 ? 'text-[clamp(1.75rem,9vmin,4rem)]' : ''
  return (
    <div className="grid min-h-0 grid-rows-[minmax(0,1fr)_minmax(0,18%)] gap-1.5">
      <div className="grid min-h-0 auto-rows-[minmax(0,1fr)] gap-1.5" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {keys.map(({ label, sub, dart, tall, off }) => (
          <Key key={label} disabled={off} className={size} style={tall ? { gridRow: `span ${tall}` } : undefined} onClick={() => onDart(dart)}>
            <span className={`flex max-w-full items-center justify-center px-1 ${keys.length > 4 ? 'gap-x-3' : 'flex-col gap-1'}`}>{label}{sub && <span className="max-w-full min-w-0 truncate font-sans text-base leading-tight font-semibold">{sub}</span>}</span>
          </Key>
        ))}
      </div>
      <div className="grid min-h-0 grid-cols-[1fr_2fr_2fr] gap-1.5">
        <Key tone="soft" aria-label={t.undo} disabled={!canUndo} onClick={onUndo}><HugeiconsIcon icon={ArrowTurnBackwardIcon} /></Key>
        <Key tone="soft" onClick={() => onDart(MISS)}>{t.miss}</Key>
        <Key tone="main" onClick={onNext}>{t.next}</Key>
      </div>
    </div>
  )
}
