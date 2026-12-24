import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './index.css'
import { keepPageInPlace, takeNewVersion } from './platform'
import { DEFAULT_CLUB, loadClub, loadPlayers } from './storage/club'
import { loadHistory, loadMatch } from './storage/match'
import { applyTheme } from './theme/apply'

// Without storage, as in some private windows, the app still works; it just forgets.
const [club, players, match, history] = await Promise.all([
  loadClub().catch(() => undefined), loadPlayers().catch(() => []), loadMatch().catch(() => undefined),
  loadHistory().catch(() => []),
])
const { theme, accent } = club ?? DEFAULT_CLUB
applyTheme(theme, accent)
keepPageInPlace()
// An open match is never interrupted.
if (!match) void takeNewVersion()
createRoot(document.getElementById('root')!).render(<StrictMode><App saved={{ club, players, match, history }} /></StrictMode>)
