import React from 'react'
import { createRoot } from 'react-dom/client'

import './ds/tokens/tokens.css'
import './ds-ext/fi-ext.css'
import './ds-ext/fi-layout.css'
import './ds-ext/fi-components.css'
import './ds-ext/fi-app.css'
import './ds-ext/fi-shell.css'
import './ds-ext/fi-vendor.css'

import App from './App'

const container = document.getElementById('root')
const root = createRoot(container)
root.render(<App />)
