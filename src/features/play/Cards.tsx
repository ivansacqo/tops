import type { ReactNode } from 'react'

export interface CardData {
  name: string
  /** The number read from the oche. */
  big: string | number
  /** Beside the name on the large card. */
  top?: string
  left?: ReactNode
  right?: ReactNode
  /** Under the name on the small card. It is dropped when the cards get too low, unless it must stay. */
  sub?: ReactNode
  subStays?: boolean
  marked?: boolean
  faded?: boolean
}

/** Score cards of any game: one or two large ones, or the thrower large and the others small. */
export function Cards({ cards, current, turn }: { cards: CardData[]; /** Null once the match is over. */ current: number | null; /** Shown on the card of the thrower. */ turn: ReactNode }) {
  const duel = cards.length <= 2
  const look = ({ marked, faded }: CardData) => `${marked ? 'outline-3 -outline-offset-3 outline-ink/70' : ''} ${faded ? 'opacity-45' : ''}`
  const card = (index: number) => {
    const data = cards[index]
    const active = index === current
    return (
      <section key={index} aria-current={active || undefined}
        className={`flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl px-3 py-2 ${look(data)} ${active ? 'bg-accent text-accent-ink' : 'bg-panel text-ink'}`}>
        <header className="flex items-baseline justify-between gap-2">
          <h2 className="truncate text-lg font-bold">{data.name}</h2>
          <span className="shrink-0 text-base font-semibold whitespace-pre">{data.top}</span>
        </header>
        {/* A wide, low card has room beside the number, not under it. */}
        <div className={`flex min-h-0 flex-1 flex-col ${duel ? '' : 'portrait:flex-row portrait:items-center'}`}>
          <div className="@container-[size] grid min-h-0 w-full flex-1 place-items-center self-stretch" aria-live={active ? 'polite' : undefined}>
            <span className={`score-digits ${String(data.big).length > 3 ? 'text-[min(112cqh,56cqw)]' : 'text-[min(112cqh,76cqw)]'}`}>{data.big}</span>
          </div>
          <div role={active ? 'status' : undefined} className={`grid h-10 shrink-0 place-items-center ${duel ? '' : 'portrait:w-[45%]'}`}>{active && turn}</div>
        </div>
        <footer className="flex min-h-6 justify-between gap-2 text-base font-medium tabular-nums">
          <span className="whitespace-nowrap">{data.left}</span>
          <span className="truncate font-bold">{data.right}</span>
        </footer>
      </section>
    )
  }
  // Name beside the number, so the number keeps its size however short the card gets.
  const row = (index: number) => {
    const data = cards[index]
    return (
      <section key={index} className={`flex min-h-0 min-w-0 items-center gap-1.5 overflow-hidden rounded-lg bg-panel px-2 ${look(data)}`}>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm leading-tight font-bold">{data.name}</h2>
          {(cards.length <= 5 || data.subStays) && <div className="truncate text-sm leading-tight">{data.sub}</div>}
        </div>
        <div className="@container-[size] grid h-full w-[46%] shrink-0 place-items-center">
          <span className={`score-digits ${String(data.big).length > 3 ? 'text-[min(100cqh,54cqw)]' : 'text-[min(100cqh,72cqw)]'}`}>{data.big}</span>
        </div>
      </section>
    )
  }
  if (duel) return <div className={`grid min-h-0 gap-2 ${cards.length === 2 ? 'grid-cols-2' : ''}`}>{cards.map((_, index) => card(index))}</div>
  const lead = current ?? 0
  const others = cards.map((_, index) => index).filter((index) => index !== lead)
  return (
    <div className="grid min-h-0 grid-rows-[minmax(0,1.3fr)_minmax(0,1fr)] gap-2 landscape:grid-cols-2 landscape:grid-rows-1">
      {card(lead)}
      <div className={`grid min-h-0 auto-rows-[minmax(0,1fr)] gap-1.5 ${others.length > 4 ? 'grid-cols-3 landscape:grid-cols-2' : 'grid-cols-2 landscape:grid-cols-1'}`}>
        {others.map(row)}
      </div>
    </div>
  )
}
