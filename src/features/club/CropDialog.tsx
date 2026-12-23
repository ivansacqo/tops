import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription, GlassDialogFooter, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog'
import { t } from '@/strings'
import { cutLogo, keepInside, placed, type Crop, type Picture } from '@/theme/logo'

interface Props { picture: Picture; onUse: (result: { logo: string; colour?: string }) => void; onCancel: () => void }

export function CropDialog({ picture, onUse, onCancel }: Props) {
  const [crop, setCrop] = useState<Crop>({ zoom: 1, x: 0, y: 0, round: false })
  const frame = useRef<HTMLDivElement>(null)
  const fingers = useRef(new Map<number, { x: number; y: number }>())
  const change = (next: (old: Crop) => Partial<Crop>) => setCrop((old) => keepInside(picture, { ...old, ...next(old) }))
  /** Zooms around the middle of the frame, so what is centred stays centred. */
  const zoomBy = (factor: number) => change((old) => {
    const zoom = Math.min(8, Math.max(1, old.zoom * factor))
    return { zoom, x: (old.x * zoom) / old.zoom, y: (old.y * zoom) / old.zoom }
  })

  const down = (event: PointerEvent) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
  }
  const move = (event: PointerEvent) => {
    const from = fingers.current.get(event.pointerId)
    if (!from) return
    const to = { x: event.clientX, y: event.clientY }
    const side = frame.current!.clientWidth
    const count = fingers.current.size
    const other = [...fingers.current].find(([id]) => id !== event.pointerId)?.[1]
    fingers.current.set(event.pointerId, to)
    // Two fingers each move the picture half the way, so together they carry it along.
    change((old) => ({ x: old.x + (to.x - from.x) / side / count, y: old.y + (to.y - from.y) / side / count }))
    if (other) {
      const before = Math.hypot(from.x - other.x, from.y - other.y)
      if (before > 10) zoomBy(Math.hypot(to.x - other.x, to.y - other.y) / before)
    }
  }
  const up = (event: PointerEvent) => fingers.current.delete(event.pointerId)
  const key = (event: KeyboardEvent) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key]
    if (!step) return
    event.preventDefault()
    change((old) => ({ x: old.x + step[0] * 0.03, y: old.y + step[1] * 0.03 }))
  }

  const { w, h } = placed(picture, crop.zoom)
  const shape = (round: boolean, label: string) => (
    <button type="button" aria-pressed={crop.round === round} onClick={() => setCrop({ ...crop, round })}
      className={`h-11 flex-1 rounded-full px-3 text-base font-semibold whitespace-nowrap ${crop.round === round ? 'bg-ink text-page' : 'bg-current/10'}`}>{label}</button>
  )
  return (
    <GlassDialog open onOpenChange={(open) => !open && onCancel()}>
      <GlassDialogContent>
        <GlassDialogTitle>{t.cropTitle}</GlassDialogTitle>
        <GlassDialogDescription className="[@media(max-height:500px)]:sr-only">{t.cropHint}</GlassDialogDescription>
        <div className="flex min-h-0 flex-col gap-3 overflow-y-auto [@media(max-height:500px)]:flex-row [@media(max-height:500px)]:items-center">
          <div ref={frame} tabIndex={0} role="application" aria-label={t.cropArea} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}
            onWheel={(event) => zoomBy(event.deltaY < 0 ? 1.1 : 1 / 1.1)}
            className={`relative mx-auto aspect-square w-[min(100%,38dvh)] shrink-0 cursor-grab touch-none overflow-hidden -outline-offset-3 bg-key [@media(max-height:500px)]:w-[40dvh] ${crop.round ? 'rounded-full' : 'rounded-xl'}`}>
            <img src={picture.image.src} alt="" draggable={false} className="pointer-events-none absolute max-w-none"
              style={{ width: `${w * 100}%`, height: `${h * 100}%`, left: `${(0.5 + crop.x - w / 2) * 100}%`, top: `${(0.5 + crop.y - h / 2) * 100}%` }} />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <input type="range" aria-label={t.zoom} min={0} max={3} step={0.01} value={Math.log2(crop.zoom)} onChange={(event) => zoomBy(2 ** Number(event.target.value) / crop.zoom)} className="h-11 w-full accent-accent" />
            <div role="group" aria-label={t.shape} className="flex gap-2">{shape(false, t.square)}{shape(true, t.round)}</div>
          </div>
        </div>
        <GlassDialogFooter>
          <GlassDialogClose>{t.cancel}</GlassDialogClose>
          <GlassDialogClose variant="solid" className="!bg-accent !text-accent-ink" onClick={() => onUse(cutLogo(picture, crop))}>{t.useLogo}</GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}
