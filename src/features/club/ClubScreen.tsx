import { Cancel01Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { useEffect, useState, type ChangeEvent } from 'react'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import type { Backdrop as BackdropKind, Club } from '@/storage/club'
import { t } from '@/strings'
import { openPicture, type Picture } from '@/theme/logo'
import { applyTheme } from '@/theme/apply'
import { standOut, THEMES, type ThemeId } from '@/theme/themes'
import { Backdrop } from './Backdrop'
import { CropDialog } from './CropDialog'

interface Props {
  club: Club
  /** First run: everything here can be skipped. */
  first: boolean
  players: string[]
  onPlayers: (names: string[]) => void
  onSave: (club: Club) => void
  onCancel: () => void
}

export function ClubScreen({ club, first, players, onPlayers, onSave, onCancel }: Props) {
  const [draft, setDraft] = useState(club)
  const [problem, setProblem] = useState('')
  const [picture, setPicture] = useState<Picture | null>(null)
  const set = (change: Partial<Club>) => setDraft((old) => ({ ...old, ...change }))
  const theme = THEMES[draft.theme]

  // The whole screen is the preview.
  useEffect(() => applyTheme(draft.theme, draft.accent), [draft.theme, draft.accent])

  const pickLogo = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      setPicture(await openPicture(file))
      setProblem('')
    } catch {
      setProblem(t.badLogo)
    }
  }
  const closePicture = () => {
    if (picture) URL.revokeObjectURL(picture.image.src)
    setPicture(null)
  }
  const removeLogo = () => set({ logo: undefined, logoColour: undefined, backdrop: draft.backdrop === 'logo' ? 'board' : draft.backdrop })

  const swatch = (label: string, colour: string, chosen: boolean, onClick: () => void) => (
    <button type="button" aria-pressed={chosen} onClick={onClick}
      className={`pressable flex h-12 items-center gap-2 rounded-lg bg-key pr-4 pl-2 text-base font-semibold ${chosen ? 'outline-3 -outline-offset-3 outline-ink' : ''}`}>
      <span className="size-8 rounded-md" style={{ background: standOut(colour, theme) }} />{label}
    </button>
  )

  return (
    <>
    <form className="safe-area relative isolate mx-auto grid h-dvh max-w-5xl grid-rows-[auto_minmax(0,1fr)_auto] gap-3 landscape:grid-cols-[1fr_auto] landscape:grid-rows-[auto_minmax(0,auto)] landscape:content-center"
      onSubmit={(event) => { event.preventDefault(); onSave({ ...draft, name: draft.name.trim() }) }}>
      <Backdrop club={draft} />
      <h1 className="score-digits self-center px-2 pt-3 text-4xl landscape:pt-0">{first ? t.welcome : t.clubAndLook}</h1>
      <div className="relative grid min-h-0 content-start gap-3 overflow-y-auto landscape:col-span-2 landscape:row-start-2 landscape:grid-cols-2">
        <section className="flex flex-col gap-4 self-start rounded-xl bg-panel p-4">
          <div className="flex items-center gap-4">
            <label className="pressable grid size-24 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-xl bg-key text-center text-base leading-tight font-semibold focus-within:outline-3 focus-within:outline-ink">
              {draft.logo ? <img src={draft.logo} alt={t.clubLogo} className="size-full object-contain p-1.5" /> : t.addLogo}
              <input id="logo-file" type="file" accept="image/*" aria-label={draft.logo ? t.changeLogo : t.addLogo} onChange={pickLogo} className="sr-only" />
            </label>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <label className="flex flex-col gap-1 text-lg font-medium">
                {t.clubName}
                <input value={draft.name} maxLength={40} autoComplete="organization" enterKeyHint="done" onChange={(event) => set({ name: event.target.value })}
                  className="h-12 w-full rounded-lg bg-page px-3 text-lg font-semibold" />
              </label>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <label htmlFor="logo-file" className="pressable grid h-12 flex-1 cursor-pointer place-items-center rounded-lg bg-key px-4 text-base font-semibold whitespace-nowrap">{t.pickPhoto}</label>
            {draft.logo && <button type="button" onClick={removeLogo} className="pressable h-12 rounded-lg bg-key px-4 text-base font-semibold whitespace-nowrap">{t.removeLogo}</button>}
          </div>
          <p role="alert" className="text-base font-semibold empty:hidden">{problem}</p>

          <div className="grid grid-cols-2 gap-2" aria-label={t.preview} role="img">
            {[true, false].map((active) => (
              <div key={String(active)} className={`rounded-lg px-3 py-2 ${active ? 'bg-accent text-accent-ink' : 'bg-page text-ink'}`}>
                <p className="score-digits py-1 text-center text-6xl">{active ? 141 : 261}</p>
                <p className="flex h-8 gap-1 pt-1 font-score text-lg leading-none font-bold">{active && ['T20', 'T19', 'D12'].map((dart) => <span key={dart} className="grid flex-1 place-items-center rounded bg-accent-soft">{dart}</span>)}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-4 self-start rounded-xl bg-panel p-4">
          <fieldset>
            <legend className="mb-2 text-lg font-medium">{t.theme}</legend>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(THEMES) as ThemeId[]).map((id) => {
                const option = THEMES[id]
                return (
                  <label key={id} style={{ background: option.page, color: option.ink }}
                    className="pressable flex h-20 cursor-pointer flex-col justify-between rounded-lg p-2 text-base font-bold has-checked:outline-3 has-checked:-outline-offset-3 has-checked:outline-current has-focus-visible:outline-3">
                    <input type="radio" name="theme" value={id} checked={draft.theme === id} onChange={() => set({ theme: id })} className="sr-only" />
                    {option.name}
                    <span className="flex gap-1">{[option.accent, option.panel, option.key].map((colour) => <span key={colour} className="h-6 flex-1 rounded" style={{ background: colour }} />)}</span>
                  </label>
                )
              })}
            </div>
          </fieldset>
          <div>
            <h2 className="mb-2 text-lg font-medium">{t.mainColour}</h2>
            <div className="flex flex-wrap gap-2">
              {swatch(t.fromTheme, theme.accent, !draft.accent, () => set({ accent: undefined }))}
              {draft.logoColour && swatch(t.fromLogo, draft.logoColour, draft.accent === draft.logoColour, () => set({ accent: draft.logoColour }))}
              <label className={`pressable flex h-12 cursor-pointer items-center gap-2 rounded-lg bg-key pr-4 pl-2 text-base font-semibold ${draft.accent && draft.accent !== draft.logoColour ? 'outline-3 -outline-offset-3 outline-ink' : ''}`}>
                <input type="color" value={(draft.accent ?? theme.accent).toLowerCase()} onChange={(event) => set({ accent: event.target.value.toUpperCase() })} className="size-8 cursor-pointer rounded-md bg-transparent" />{t.ownColour}
              </label>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium">{t.backdrop}</h2>
            <GlassTabs<BackdropKind> aria-label={t.backdrop} className="roomy:[&_button]:text-base" highlightClassName="bg-ink/25" value={draft.backdrop} onValueChange={(backdrop) => set({ backdrop })}
              options={[{ value: 'plain', label: t.plain }, { value: 'board', label: t.board }, ...(draft.logo ? [{ value: 'logo' as const, label: t.logo }] : [])]} />
          </div>
          {players.length > 0 && (
            <div>
              <h2 className="mb-2 text-lg font-medium">{t.savedPlayers}</h2>
              <ul className="flex flex-wrap gap-2">
                {players.map((name) => (
                  <li key={name} className="flex h-12 items-center rounded-lg bg-key pl-3 text-base font-semibold">{name}
                    <button type="button" aria-label={t.removePlayer(name)} onClick={() => onPlayers(players.filter((other) => other !== name))} className="pressable grid size-12 place-items-center"><HugeiconsIcon icon={Cancel01Icon} size={18} /></button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
      <div className="flex justify-end gap-2 landscape:col-start-2 landscape:row-start-1">
        <GlassButton size="lg" material="tinted" className="flex-1 bg-panel text-ink landscape:flex-none roomy:text-lg" onClick={onCancel}>{first ? t.skip : t.cancel}</GlassButton>
        <GlassButton type="submit" size="lg" material="tinted" className="flex-1 bg-accent text-accent-ink landscape:flex-none roomy:text-lg">{t.save}</GlassButton>
      </div>
    </form>
    {picture && (
      <CropDialog picture={picture} onCancel={closePicture}
        onUse={({ logo, colour }) => {
          // A club colour taken from the old logo follows the new one.
          set({ logo, logoColour: colour, accent: draft.accent && draft.accent === draft.logoColour ? colour : draft.accent })
          closePicture()
        }} />
    )}
    </>
  )
}
