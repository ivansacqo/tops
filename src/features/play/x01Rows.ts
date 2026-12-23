import { average, type X01Config, type X01State } from '@/engine/x01'
import { t } from '@/strings'
import type { ResultRow } from './ResultDialog'

export function x01Rows({ players }: X01State, config: X01Config): ResultRow[] {
  const stats = (i: number) => players[i].stats
  return [
    [config.sets > 1 ? t.setsShort : t.legsShort, (i) => (config.sets > 1 ? players[i].sets : players[i].legs)],
    [t.average, (i) => average(stats(i).points, stats(i).darts).toFixed(1)],
    [t.first9, (i) => average(stats(i).first9Points, stats(i).first9Darts).toFixed(1)],
    ['180', (i) => stats(i).tons[180]],
    [t.highFinish, (i) => stats(i).highFinish || '–'],
    [t.bestLeg, (i) => stats(i).bestLeg ?? '–'],
  ]
}
