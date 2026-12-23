import { useEffect } from 'react'

/** Keeps the screen on during a match. The lock is lost in the background, so it is taken again on return. */
export function useWakeLock() {
  useEffect(() => {
    let lock: WakeLockSentinel | undefined
    let done = false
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
  }, [])
}
