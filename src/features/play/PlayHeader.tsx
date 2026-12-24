import { ArrowLeft01Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import type { ReactNode } from 'react'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { t } from '@/strings'

export function PlayHeader({ title, logo, onLeave, children }: { title: string; logo: string; onLeave: () => void; children?: ReactNode }) {
  return (
    <header className="flex items-center justify-between gap-2 landscape:col-span-2">
      <GlassButton material="tinted" className="w-10 bg-panel !px-0 text-ink roomy:[&_svg]:size-6" aria-label={t.leave} onClick={onLeave} icon={<HugeiconsIcon icon={ArrowLeft01Icon} />} />
      <h1 className="flex min-w-0 items-center gap-2 font-score text-2xl font-bold whitespace-nowrap">
        <img src={logo} alt="" className="size-10 shrink-0 object-contain" />
        <span className="truncate">{title}</span>
      </h1>
      {children ?? <span className="w-10" />}
    </header>
  )
}
