import { useMemo, useState } from 'react'
import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogFooter, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog'
import { ResultTable } from '@/features/play/ResultDialog'
import { matchResult, matchTitle } from '@/features/play/summary'
import type { Finished } from '@/storage/match'
import { t } from '@/strings'

const PAGE = 40
const when = new Intl.DateTimeFormat('hr', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })

function Item({ match, onOpen }: { match: Finished; onOpen: () => void }) {
  const { winner, rows } = useMemo(() => matchResult(match), [match])
  return (
    <button type="button" onClick={onOpen} className="pressable flex w-full flex-col gap-1.5 rounded-xl bg-panel px-4 py-3 text-left">
      <span className="flex w-full items-baseline justify-between gap-3">
        <span className="font-score text-2xl leading-none font-bold">{matchTitle(match)}</span>
        <span className="text-sm tabular-nums">{when.format(match.finishedAt)}</span>
      </span>
      <span className="flex flex-wrap gap-x-4 gap-y-1 text-base">
        {match.names.map((name, i) => (
          <span key={i} className={i === winner && match.names.length > 1 ? 'rounded-md bg-accent px-2 font-bold text-accent-ink' : ''}>{name}: <span className="font-bold tabular-nums">{rows[0][1](i)}</span></span>
        ))}
      </span>
    </button>
  )
}

export function MatchList({ history, onDelete }: { history: Finished[]; onDelete: (match: Finished) => void }) {
  const [shown, setShown] = useState(PAGE)
  const [open, setOpen] = useState<Finished | null>(null)
  const [sure, setSure] = useState(false)
  if (!history.length) return <p className="rounded-xl bg-panel p-4 text-lg">{t.noMatches}</p>
  return (
    <>
      <ul className="grid gap-2 landscape:grid-cols-2">
        {history.slice(0, shown).map((match) => <li key={match.startedAt}><Item match={match} onOpen={() => { setSure(false); setOpen(match) }} /></li>)}
      </ul>
      {history.length > shown && <button type="button" className="pressable mt-2 h-12 w-full rounded-lg bg-key text-lg font-semibold" onClick={() => setShown(shown + PAGE)}>{t.showMore}</button>}
      <GlassDialog open={open !== null} onOpenChange={(next) => !next && setOpen(null)}>
        <GlassDialogContent>
          <GlassDialogTitle>{open && matchTitle(open)}</GlassDialogTitle>
          {open && <ResultTable names={open.names} rows={matchResult(open).rows} />}
          <GlassDialogFooter>
            {sure
              ? <GlassDialogClose variant="destructive" onClick={() => { if (open) onDelete(open); setOpen(null) }}>{t.reallyDelete}</GlassDialogClose>
              : <button type="button" className="h-11 rounded-full px-4 text-base font-semibold" onClick={() => setSure(true)}>{t.deleteMatch}</button>}
            <GlassDialogClose variant="solid" className="!bg-accent !text-accent-ink">{t.close}</GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </>
  )
}
