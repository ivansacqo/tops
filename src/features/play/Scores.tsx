import { dartLabel, type Dart } from '@/engine/types'
import { average, type X01Config, type X01State } from '@/engine/x01'
import { t } from '@/strings'

interface Props { state: X01State; names: string[]; config: X01Config; /** Remaining of the current player, with the darts entered so far. */ live: number; draft: Dart[]; route: Dart[] | null; notice: string; /** Dart entry keeps its three places on show; totals only show a checkout. */ showSlots: boolean }

export function Scores({ state, names, config, live, draft, route, notice, showSlots }: Props) {
  // Thrown darts first, then the suggested ones in the places still free.
  const slots = [0, 1, 2].map((at) => ({ thrown: draft[at], next: route?.[at - draft.length] }))
  const turn = notice
    ? <p className="text-sm leading-tight font-bold text-balance">{notice}</p>
    : (showSlots || route) && (
      <p className="flex w-full max-w-72 gap-1.5 font-score text-2xl leading-none font-bold">
        {slots.map(({ thrown, next }, at) => (
          <span key={at} className={`grid h-9 min-w-0 flex-1 place-items-center rounded-md ${thrown ? 'bg-accent-ink text-accent' : 'bg-accent-soft'}`}>{thrown ? dartLabel(thrown) : next ? dartLabel(next) : ''}</span>
        ))}
      </p>
    )
  const duel = names.length <= 2
  const card = (index: number) => {
    const player = state.players[index]
    const active = index === state.current && state.winner === null
    const wins = config.sets > 1 ? `${t.setsShort} ${player.sets}  ${t.legsShort} ${player.legs}` : `${t.legsShort} ${player.legs}`
    const avg = average(player.stats.points, player.stats.darts).toFixed(1)
    const remaining = active ? live : player.remaining
    return (
      <section key={index} aria-current={active || undefined}
        className={`flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl px-3 py-2 ${active ? 'bg-accent text-accent-ink' : 'bg-panel text-ink'}`}>
        <header className="flex items-baseline justify-between gap-2">
          <h2 className="truncate text-lg font-bold">{names[index]}</h2>
          <span className="shrink-0 text-base font-semibold whitespace-pre">{wins}</span>
        </header>
        {/* A wide, low card has room beside the number, not under it. */}
        <div className={`flex min-h-0 flex-1 flex-col ${duel ? '' : 'portrait:flex-row portrait:items-center'}`}>
          <div className="@container-[size] grid min-h-0 w-full flex-1 place-items-center self-stretch" aria-live={active ? 'polite' : undefined}>
            <span className="score-digits text-[min(112cqh,76cqw)]">{remaining}</span>
          </div>
          <div role={active ? 'status' : undefined} className={`grid h-10 shrink-0 place-items-center ${duel ? '' : 'portrait:w-[45%]'}`}>{active && turn}</div>
        </div>
        <footer className="flex justify-between gap-2 text-base font-medium tabular-nums">
          <span>{t.average} {avg}</span>
          {player.last && <span className="font-bold">{player.last.bust ? t.bust : player.last.scored}</span>}
        </footer>
      </section>
    )
  }
  // Name beside the number, so the number keeps its size however short the card gets.
  const row = (index: number) => {
    const player = state.players[index]
    return (
      <section key={index} className="flex min-h-0 min-w-0 items-center gap-1.5 overflow-hidden rounded-lg bg-panel px-2">
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm leading-tight font-bold">{names[index]}</h2>
          {names.length <= 5 && <p className="truncate text-sm leading-tight">{config.sets > 1 ? `${player.sets} : ${player.legs}` : `${t.legsShort} ${player.legs}`}</p>}
        </div>
        <div className="@container-[size] grid h-full w-[46%] shrink-0 place-items-center">
          <span className="score-digits text-[min(100cqh,72cqw)]">{player.remaining}</span>
        </div>
      </section>
    )
  }
  if (duel) return <div className={`grid min-h-0 gap-2 ${names.length === 2 ? 'grid-cols-2' : ''}`}>{names.map((_, index) => card(index))}</div>
  const others = names.map((_, index) => index).filter((index) => index !== state.current)
  return (
    <div className="grid min-h-0 grid-rows-[minmax(0,1.3fr)_minmax(0,1fr)] gap-2 landscape:grid-cols-2 landscape:grid-rows-1">
      {card(state.current)}
      <div className={`grid min-h-0 auto-rows-[minmax(0,1fr)] gap-1.5 ${others.length > 4 ? 'grid-cols-3 landscape:grid-cols-2' : 'grid-cols-2 landscape:grid-cols-1'}`}>
        {others.map(row)}
      </div>
    </div>
  )
}
