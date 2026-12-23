import type { Dart } from '@/engine/types'
import { average, type X01Config, type X01State } from '@/engine/x01'
import { t } from '@/strings'
import { Cards } from './Cards'
import { Slots } from './Slots'

interface Props { state: X01State; names: string[]; config: X01Config; /** Remaining of the current player, with the darts entered so far. */ live: number; draft: Dart[]; route: Dart[] | null; notice: string; /** Dart entry keeps its three places on show; totals only show a checkout. */ showSlots: boolean }

export function Scores({ state, names, config, live, draft, route, notice, showSlots }: Props) {
  const turn = notice
    ? <p className="text-sm leading-tight font-bold text-balance">{notice}</p>
    : (showSlots || route) && <Slots thrown={draft} route={route} />
  const cards = state.players.map((player, i) => ({
    name: names[i],
    big: i === state.current && state.winner === null ? live : player.remaining,
    top: config.sets > 1 ? `${t.setsShort} ${player.sets}  ${t.legsShort} ${player.legs}` : `${t.legsShort} ${player.legs}`,
    left: `${t.average} ${average(player.stats.points, player.stats.darts).toFixed(1)}`,
    right: player.last && (player.last.bust ? t.bust : player.last.scored),
    sub: config.sets > 1 ? `${player.sets} : ${player.legs}` : `${t.legsShort} ${player.legs}`,
  }))
  return <Cards cards={cards} current={state.winner === null ? state.current : null} turn={turn} />
}
