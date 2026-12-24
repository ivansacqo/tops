import { KeepAwake } from '@capacitor-community/keep-awake'
import { App } from '@capacitor/app'
import { Capacitor, registerPlugin, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'

/** What differs between the Android app and the browser. */
const native = Capacitor.isNativePlatform()

/** Android greys out files whose type it does not know, which happens to backups sent through chats. So any file may be picked there. */
export const BACKUP_FILES = native ? undefined : '.json,application/json'

/** Hands a file to the user: a download in the browser, the share sheet on Android. */
export async function saveFile(name: string, text: string) {
  if (native) {
    const { uri } = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 })
    // Closing the share sheet without choosing anything is not a failure.
    await Share.share({ title: name, files: [uri] }).catch((error: Error) => { if (!/cancel/i.test(error.message)) throw error })
    return
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
}

/** Keeps the screen on until the returned function is called. */
export function keepScreenOn() {
  if (native) {
    void KeepAwake.keepAwake()
    return () => void KeepAwake.allowSleep()
  }
  let lock: WakeLockSentinel | undefined
  let done = false
  // The browser drops the lock in the background, so it is taken again on return.
  const take = async () => {
    if (document.visibilityState !== 'visible') return
    try {
      lock = await navigator.wakeLock?.request('screen')
      if (done) void lock?.release()
    } catch {
      // Refused, for example in battery saver. The match works without it.
    }
  }
  void take()
  document.addEventListener('visibilitychange', take)
  return () => {
    done = true
    document.removeEventListener('visibilitychange', take)
    void lock?.release()
  }
}

const TYPING = 'textarea, input:not([type=file], [type=range], [type=color], [type=checkbox], [type=radio])'

/** The page itself never scrolls, only the lists in it. iOS still pushes it up for the keyboard or while turning, and would leave it there. */
export function keepPageInPlace() {
  const page = [document.documentElement, document.body]
  const settle = () => {
    if (document.activeElement?.matches(TYPING)) return
    for (const element of page) if (element.scrollTop) element.scrollTop = 0
  }
  addEventListener('scroll', (event) => { if (event.target === document || page.includes(event.target as HTMLElement)) settle() }, { capture: true, passive: true })
  // The focus has moved on only after the event.
  addEventListener('focusout', () => setTimeout(settle))
  for (const name of ['resize', 'pageshow']) addEventListener(name, settle)
}

/** Moves to a new version at once if nothing on the page has been touched yet. Otherwise it waits for the next opening or refresh. */
export async function takeNewVersion() {
  if (native || !navigator.serviceWorker?.controller) return
  // navigator.userActivation would not do: it stays set over a refresh.
  let touched = false
  for (const name of ['pointerdown', 'keydown']) addEventListener(name, () => { touched = true }, { capture: true, once: true })
  const registration = await navigator.serviceWorker.ready
  const take = () => {
    if (!registration.waiting || touched) return
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true })
    registration.waiting.postMessage({ type: 'SKIP_WAITING' })
  }
  const watch = () => registration.installing?.addEventListener('statechange', take)
  take()
  watch()
  registration.addEventListener('updatefound', watch)
}

const PageColour = registerPlugin<{ set: (options: { colour: string }) => Promise<void> }>('PageColour')

/** The clock and the battery stay readable, on the colour of the page. */
export function colourSystemBars(dark: boolean, page: string) {
  if (!native) return
  void SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light })
  void PageColour.set({ colour: page })
}

/** The Android back button: closes an open dialog, then does `back`, or leaves the app when there is nothing to go back to. */
export function onBackButton(back: (() => void) | null) {
  if (!native) return () => {}
  const listener = App.addListener('backButton', () => {
    if (document.querySelector('[role=dialog], [role=alertdialog]')) {
      (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    } else if (back) back()
    else void App.minimizeApp()
  })
  return () => void listener.then((handle) => handle.remove())
}
