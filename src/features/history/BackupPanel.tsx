import { useState, type ChangeEvent } from 'react'
import { BACKUP_FILES, saveFile } from '@/platform'
import { readBackup, writeBackup, type Backup } from '@/storage/backup'
import type { Club } from '@/storage/club'
import type { Finished } from '@/storage/match'
import { t } from '@/strings'

const button = 'pressable grid h-12 cursor-pointer place-items-center rounded-lg px-4 text-lg font-semibold focus-within:outline-3 focus-within:outline-ink'

export function BackupPanel({ club, players, history, onRestore }: { club: Club; players: string[]; history: Finished[]; onRestore: (backup: Backup) => void }) {
  const [note, setNote] = useState('')
  const [waiting, setWaiting] = useState<Backup | null>(null)
  const save = async () => {
    try {
      await saveFile(`tops-kopija-${new Date().toLocaleDateString('sv')}.json`, writeBackup({ club, players, matches: history }))
      setNote('')
    } catch {
      setNote(t.saveFailed)
    }
  }
  const pick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      setWaiting(readBackup(await file.text()))
      setNote('')
    } catch {
      setWaiting(null)
      setNote(t.badBackup)
    }
  }
  return (
    <section className="flex max-w-xl flex-col gap-4 rounded-xl bg-panel p-4">
      <p className="text-lg leading-snug text-pretty">{t.backupAbout}</p>
      <button type="button" onClick={save} className={`${button} bg-accent text-accent-ink`}>{t.saveBackup}</button>
      <label className={`${button} bg-key`}>{t.openBackup}<input type="file" accept={BACKUP_FILES} onChange={pick} className="sr-only" /></label>
      {waiting && (
        <div className="flex flex-col gap-3 rounded-lg bg-page p-4">
          <p className="text-lg leading-snug">{t.restoreAbout(waiting.club?.name || 'Tops', waiting.matches.length)}</p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className={`${button} bg-key`} onClick={() => setWaiting(null)}>{t.cancel}</button>
            <button type="button" className={`${button} bg-accent text-accent-ink`} onClick={() => { onRestore(waiting); setWaiting(null); setNote(t.restored) }}>{t.restore}</button>
          </div>
        </div>
      )}
      <p role="status" className="text-lg font-semibold empty:hidden">{note}</p>
    </section>
  )
}
