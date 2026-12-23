import type { Club } from '@/storage/club'

const slice = (index: number) => {
  const at = (step: number) => {
    const angle = ((index * 18 + step) * Math.PI) / 180
    return `${(500 * Math.cos(angle)).toFixed(1)} ${(500 * Math.sin(angle)).toFixed(1)}`
  }
  return `M0 0L${at(-9)}A500 500 0 0 1 ${at(9)}Z`
}

/** Sits behind the menus. During a match the score cards cover the screen. */
export function Backdrop({ club }: { club: Club }) {
  if (club.backdrop === 'logo' && club.logo) {
    return <img src={club.logo} alt="" className="pointer-events-none fixed top-1/2 left-1/2 -z-10 size-[90vmin] -translate-1/2 object-contain opacity-10" />
  }
  if (club.backdrop !== 'board') return null
  return (
    <svg viewBox="-500 -500 1000 1000" aria-hidden className="pointer-events-none fixed right-0 bottom-0 -z-10 size-[130vmin] translate-x-1/3 translate-y-1/4 fill-panel stroke-panel">
      {Array.from({ length: 10 }, (_, i) => <path key={i} d={slice(i * 2)} opacity="0.55" stroke="none" />)}
      <g fill="none" strokeWidth="26" opacity="0.9"><circle r="486" /><circle r="290" /></g>
      <circle r="44" stroke="none" />
    </svg>
  )
}
