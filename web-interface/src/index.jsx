import { createRoot } from 'react-dom/client'

import './iq/iq.css'
import { applyTheme } from '@/app/theme'

import App from './App'

// The IQ theme's class on <html> before the first render, so nothing flashes.
applyTheme()

const container = document.getElementById('root')
const root = createRoot(container)
root.render(<App />)
