import { dartLabel, type Dart } from '@/engine/types'

/** The three darts of a turn: thrown ones first, then the suggested ones in the places still free. */
export function Slots({ thrown, route, small }: { thrown: Dart[]; route?: Dart[] | null; small?: boolean }) {
  return (
    <p className={`flex w-full font-score leading-none font-bold ${small ? 'gap-0.5 text-base' : 'max-w-72 gap-1.5 text-2xl'}`}>
      {[0, 1, 2].map((at) => {
        const next = route?.[at - thrown.length]
        return (
          <span key={at} className={`grid min-w-0 flex-1 place-items-center ${small ? 'h-5 rounded' : 'h-9 rounded-md'} ${thrown[at] ? 'bg-accent-ink text-accent' : 'bg-accent-soft'}`}>
            {thrown[at] ? dartLabel(thrown[at]) : next ? dartLabel(next) : ''}
          </span>
        )
      })}
    </p>
  )
}
