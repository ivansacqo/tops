import { CRICKET_TARGETS, type CricketConfig, type CricketPlayer } from '@/engine/cricket'
import { t } from '@/strings'
import { Slots } from './Slots'
import type { Shown } from './views'

/** One mark is a stroke, two a cross, three a cross in a circle, as on a chalkboard. */
function Mark({ marks }: { marks: number }) {
  return (
    <svg viewBox="0 0 24 24" className="absolute inset-0 m-auto h-full max-h-16 w-full py-0.5" fill="none" stroke="currentColor" strokeWidth="2.75" strokeLinecap="round" role="img" aria-label={String(marks)}>
      {marks === 0 && <circle cx="12" cy="12" r="1.25" fill="currentColor" stroke="none" opacity="0.45" />}
      {marks > 0 && <path d="M7 17L17 7" />}
      {marks > 1 && <path d="M7 7l10 10" />}
      {marks > 2 && <circle cx="12" cy="12" r="10" />}
    </svg>
  )
}

export function CricketBoard({ state, draft, config, names }: Shown<CricketConfig, CricketPlayer>) {
  const { players, current, legs, winner } = state
  const few = names.length <= 2
  const columns = few ? 'grid-cols-7' : 'grid-cols-[minmax(5.5rem,1.6fr)_repeat(7,minmax(0,1fr))_minmax(3.5rem,1.5fr)]'
  const active = (i: number) => i === current && winner === null
  return (
    <div className="grid min-h-0 gap-1.5" style={{ gridTemplateRows: `auto ${names.map((_, i) => (names.length > 4 && active(i) ? 'minmax(0,1.7fr)' : 'minmax(0,1fr)')).join(' ')}` }}>
      <div className={`grid gap-1.5 px-1.5 text-center font-score text-xl leading-none font-bold ${columns}`} aria-hidden>
        {!few && <span />}
        {CRICKET_TARGETS.map((target, at) => (
          <span key={target} className={players.every(({ marks }) => marks[at] >= 3) ? 'line-through opacity-40' : ''}>{target === 25 ? 'B' : target}</span>
        ))}
      </div>
      {players.map(({ marks, points }, i) => {
        const strip = marks.map((count, at) => <span key={at} className="relative h-full min-h-0"><Mark marks={count} /></span>)
        const won = config.legs > 1 && `${t.legsShort} ${legs[i]}`
        const colours = active(i) ? 'bg-accent text-accent-ink' : 'bg-panel text-ink'
        if (few) {
          return (
            <section key={i} aria-current={active(i) || undefined} className={`grid min-h-0 grid-rows-[minmax(0,1.5fr)_minmax(0,1fr)] gap-1 overflow-hidden rounded-xl p-1.5 ${colours}`}>
              <div className="flex min-h-0 items-stretch gap-3 px-1.5">
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <h2 className="flex items-baseline justify-between gap-2 text-lg leading-tight font-bold"><span className="truncate">{names[i]}</span><span className="shrink-0 text-base font-semibold">{won}</span></h2>
                  {active(i) && <Slots thrown={draft} />}
                </div>
                <div className="@container-[size] grid w-[38%] shrink-0 place-items-center"><span className="score-digits text-[min(125cqh,62cqw)]">{points}</span></div>
              </div>
              <div className={`grid min-h-0 gap-1.5 ${columns}`}>{strip}</div>
            </section>
          )
        }
        return (
          <section key={i} aria-current={active(i) || undefined} className={`grid min-h-0 items-center gap-1.5 overflow-hidden rounded-lg px-1.5 ${columns} ${colours}`}>
            <div className="min-w-0">
              <h2 className="truncate text-base leading-tight font-bold">{names[i]}</h2>
              {active(i) ? <Slots thrown={draft} small /> : names.length <= 4 && won && <p className="text-sm leading-tight">{won}</p>}
            </div>
            {strip}
            <div className="@container-[size] grid h-full place-items-center"><span className="score-digits text-[min(95cqh,64cqw)]">{points}</span></div>
          </section>
        )
      })}
    </div>
  )
}
