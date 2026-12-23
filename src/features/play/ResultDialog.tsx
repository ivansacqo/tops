import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogFooter, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog'
import { t } from '@/strings'

/** A line of the result: its label and the value of each player. */
export type ResultRow = [string, (index: number) => string | number]

export function ResultTable({ names, rows }: { names: string[]; rows: ResultRow[] }) {
  return (
    <div className="max-h-[60dvh] overflow-auto">
      <table className="w-full text-left text-base tabular-nums">
        <thead><tr><td />{names.map((name, i) => <th key={i} className="max-w-20 truncate py-1 pl-2 text-right font-bold">{name}</th>)}</tr></thead>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label}><th scope="row" className="py-1 font-medium">{label}</th>{names.map((_, i) => <td key={i} className="pl-2 text-right font-bold">{value(i)}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function ResultDialog({ open, title, names, rows, onFix, onFinish }: { open: boolean; title: string; names: string[]; rows: ResultRow[]; onFix: () => void; onFinish: () => void }) {
  return (
    <GlassDialog open={open} dismissible={false}>
      <GlassDialogContent>
        <GlassDialogTitle>{title}</GlassDialogTitle>
        <ResultTable names={names} rows={rows} />
        <GlassDialogFooter>
          <GlassDialogClose onClick={onFix}>{t.fix}</GlassDialogClose>
          <GlassDialogClose variant="solid" className="!bg-accent !text-accent-ink" onClick={onFinish}>{t.newMatch}</GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}
