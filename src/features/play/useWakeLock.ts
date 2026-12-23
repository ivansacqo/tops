import { useEffect } from 'react'
import { keepScreenOn } from '@/platform'

/** Keeps the screen on during a match. */
export const useWakeLock = () => useEffect(keepScreenOn, [])
