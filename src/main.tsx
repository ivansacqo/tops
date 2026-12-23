import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './index.css'
import { applyTheme, THEMES } from './theme/themes'

applyTheme(THEMES.ploca)
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
