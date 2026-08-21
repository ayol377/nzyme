/*
 * Demo entry point.
 *
 * Identical to the production entry except that it installs the demo
 * backend first. Built by webpack.demo.js; the production bundle does not
 * reference this file, so none of the fixture data ships to real nodes.
 */
import './demo/install'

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
