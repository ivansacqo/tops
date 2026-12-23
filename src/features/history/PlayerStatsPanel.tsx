import { useMemo, useState } from 'react'
import { playerSummary, sameName, type GameSummary } from '@/engine/stats'
import { average } from '@/engine/x01'
import { DEFAULT_CONFIGS, type Finished, type GameId } from '@/storage/match'
import { t } from '@/strings'

const OTHER = (Object.keys(DEFAULT_CONFIGS) as GameId[]).filter((id) => id !== 'x01')

function Tile({ label, value, wide }: { label: string; value: string | number; wide?: boolean }) {
  return (
    <div className={`flex flex-col justify-between gap-2 rounded-lg bg-page p-3 ${wide ? 'col-span-2' : ''}`}>
      <dt className="text-base leading-tight">{label}</dt>
      <dd className={`font-score leading-none font-bold tabular-nums ${wide ? 'text-6xl' : 'text-4xl'}`}>{value}</dd>
    </div>
  )
}
const wins = ({ wins: won, contested }: GameSummary) => (contested ? t.winsOf(won, contested) : '–')

export function PlayerStatsPanel({ history, players }: { history: Finished[]; players: string[] }) {
  const names = useMemo(() => {
    const seen: string[] = []
    for (const name of [...history.flatMap((match) => match.names), ...players]) if (!seen.some((other) => sameName(other, name))) seen.push(name)
    return seen
  }, [history, players])
  const [chosen, setChosen] = useState(names[0])
  const { x01, games } = useMemo(() => playerSummary(history, chosen ?? ''), [history, chosen])
  if (!names.length) return <p className="rounded-xl bg-panel p-4 text-lg">{t.noMatches}</p>
  const others = OTHER.filter((id) => games[id])
  return (
    <div className="grid gap-3">
      <div role="radiogroup" aria-label={t.players} className="flex flex-wrap gap-2">
        {names.map((name) => (
          <button key={name} type="button" role="radio" aria-checked={name === chosen} onClick={() => setChosen(name)}
            className={`pressable h-11 rounded-lg px-4 text-base font-bold ${name === chosen ? 'bg-accent text-accent-ink' : 'bg-panel'}`}>{name}</button>
        ))}
      </div>
      {!x01 && !others.length && <p className="rounded-xl bg-panel p-4 text-lg">{t.noStats(chosen)}</p>}
      <div className="grid items-start gap-3 landscape:grid-cols-2">
        {x01 && games.x01 && (
          <section className="rounded-xl bg-panel p-4">
            <h2 className="mb-3 text-lg font-medium">{t.x01Stats}</h2>
            <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Tile wide label={t.average} value={average(x01.points, x01.darts).toFixed(1)} />
              <Tile wide label={t.first9} value={average(x01.first9Points, x01.first9Darts).toFixed(1)} />
              <Tile label="180" value={x01.tons[180]} />
              <Tile label="140+" value={x01.tons[140]} />
              <Tile label="100+" value={x01.tons[100]} />
              <Tile label="60+" value={x01.tons[60]} />
              <Tile label={t.highFinish} value={x01.highFinish || '–'} />
              <Tile label={t.bestLeg} value={x01.bestLeg ?? '–'} />
              <Tile label={t.wonMatches} value={wins(games.x01)} />
              <Tile label={t.doubleRate} value={x01.doubleAttempts ? `${Math.round((x01.doubleHits / x01.doubleAttempts) * 100)} %` : '–'} />
            </dl>
            <p className="mt-3 text-sm leading-snug">{t.doubleRateNote}</p>
          </section>
        )}
        {others.length > 0 && (
          <section className="rounded-xl bg-panel p-4">
            <h2 className="mb-1 text-lg font-medium">{t.otherGames}</h2>
            <ul className="divide-y divide-ink/15">
              {others.map((id) => {
                const game = games[id]!
                const best = game.best === null ? null : `${t.bestOf[id as keyof typeof t.bestOf]} ${id === 'cricket' ? game.best.toFixed(2) : game.best}`
                return (
                  <li key={id} className="flex items-center justify-between gap-3 py-3">
                    <span><span className="block text-lg leading-tight font-bold">{t.games[id]}</span>{id !== 'killer' && best && <span className="text-base">{best}</span>}</span>
                    <span className="text-right text-base">{t.played} <b className="tabular-nums">{game.matches}</b>{game.contested > 0 && <><br />{t.wonMatches} <b className="tabular-nums">{wins(game)}</b></>}</span>
                  </li>
                )
              })}
            </ul>
          </section>
        )}
      </div>
    </div>
  )
}
