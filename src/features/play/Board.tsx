import type { Dart } from '@/engine/types'

const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5]
const RINGS = { single: [58, 95], double: [95, 106], inner: [16, 50], triple: [50, 58] } as const

function wedge(index: number, [inner, outer]: readonly [number, number]) {
  const point = (radius: number, step: number) => {
    const angle = ((index * 18 + step - 90) * Math.PI) / 180
    return `${(radius * Math.cos(angle)).toFixed(2)} ${(radius * Math.sin(angle)).toFixed(2)}`
  }
  return `M${point(inner, -9)}L${point(outer, -9)}A${outer} ${outer} 0 0 1 ${point(outer, 9)}L${point(inner, 9)}A${inner} ${inner} 0 0 0 ${point(inner, -9)}Z`
}

/** The dartboard with the fields of the checkout route lit: the next dart full, later ones softer. */
export function Board({ route, className }: { route: Dart[] | null; className?: string }) {
  const next = route?.[0]
  const isNext = (segment: number, multiplier: number) => next?.segment === segment && next.multiplier === multiplier
  const light = (segment: number, multiplier: number) => {
    if (isNext(segment, multiplier)) return 'fill-accent stroke-ink [stroke-width:2.5]'
    return route?.some((dart) => dart.segment === segment && dart.multiplier === multiplier) ? 'fill-ink' : ''
  }
  const fields = ORDER.flatMap((segment, index) => {
    const dark = index % 2 === 0
    const single = dark ? 'fill-page' : 'fill-key'
    const ring = dark ? 'fill-ink/30' : 'fill-ink/15'
    return [
      { key: `${segment}-s`, path: wedge(index, RINGS.single), lit: light(segment, 1), base: single },
      { key: `${segment}-i`, path: wedge(index, RINGS.inner), lit: '', base: single },
      { key: `${segment}-t`, path: wedge(index, RINGS.triple), lit: light(segment, 3), base: ring },
      { key: `${segment}-d`, path: wedge(index, RINGS.double), lit: light(segment, 2), base: ring },
    ]
  })
  // Lit fields come last so their outline is not covered by a neighbour.
  fields.sort((a, b) => Number(a.lit.includes('stroke')) - Number(b.lit.includes('stroke')))
  return (
    <svg viewBox="-128 -128 256 256" aria-hidden className={className}>
      <circle r="127" className="fill-page" />
      {fields.map(({ key, path, lit, base }) => <path key={key} d={path} className={lit || base} />)}
      <circle r="16" className={light(25, 1) || 'fill-ink/15'} />
      <circle r="7" className={light(25, 2) || 'fill-ink/30'} />
      {ORDER.map((segment, index) => {
        const angle = ((index * 18 - 90) * Math.PI) / 180
        const lit = route?.some((dart) => dart.segment === segment)
        return (
          <text key={segment} x={117 * Math.cos(angle)} y={117 * Math.sin(angle)} textAnchor="middle" dominantBaseline="central"
            className={`font-score text-[17px] font-bold ${lit ? 'fill-ink' : 'fill-ink/45'}`}>{segment}</text>
        )
      })}
    </svg>
  )
}
