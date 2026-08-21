/*
 * Demo mode.
 *
 * Serves the whole console from a fixed, fictional dataset so the interface
 * can be shown, reviewed and screenshotted without a running nzyme node,
 * taps or database. Activated by `window.appConfig.demoMode`, which the
 * demo HTML template sets — the production bundle never turns this on.
 */

import axiosEsm from 'axios'
import Store from '../util/Store'
import { demoAdapter } from './adapter'
import { ORGANIZATION, TENANT } from './world'

export function isDemoMode () {
  return Boolean(window.appConfig && window.appConfig.demoMode)
}

/*
 * The app reaches axios two ways — `import axios from 'axios'` in most
 * services and `require('axios')` in PingService — and webpack resolves
 * those to the ESM and CJS builds respectively. Those are separate module
 * instances with separate `defaults`, so patching one leaves the other
 * talking to the network. Patch every instance we can reach.
 */
function axiosInstances () {
  const found = new Set()

  const add = (candidate) => {
    if (!candidate) return
    const instance = candidate.default && candidate.default.defaults ? candidate.default : candidate
    if (instance && instance.defaults) found.add(instance)
  }

  add(axiosEsm)

  try {
    // eslint-disable-next-line
    add(require('axios'))
  } catch (e) {
    // Only one build is bundled — nothing more to patch.
  }

  return [...found]
}

export function installDemoMode () {
  if (!isDemoMode()) {
    return false
  }

  const instances = axiosInstances()
  instances.forEach((instance) => { instance.defaults.adapter = demoAdapter })

  // Walk in already signed in and scoped to the demo tenant, so the demo
  // opens on the console itself rather than on the login and tenant gates.
  // `?anon` holds the session back so the sign-in screens can be shown.
  if (new URLSearchParams(window.location.search).has('anon')) {
    Store.delete('sessionid')
  } else {
    Store.set('sessionid', 'demo-session-token')
  }

  Store.set('selected_organization', ORGANIZATION.id)
  Store.set('selected_tenant', TENANT.id)

  console.info(`[nzyme] Demo mode: serving a fictional dataset from ${instances.length} axios instance(s). No backend calls are made.`)

  return true
}

/**
 * Hold the window `load` event open for a moment.
 *
 * Headless screenshot tools capture on `load`, which lands before the first
 * data round-trip has resolved — every screenshot would show the boot mark.
 * With `?screenshot` (optionally `?screenshot=2000`) the demo pulls in a
 * deliberately slow image, which keeps `load` pending until the console has
 * actually rendered. Purely a capture aid, and only in the demo bundle.
 */
export function holdLoadForScreenshot () {
  if (!isDemoMode()) return false

  const params = new URLSearchParams(window.location.search)
  if (!params.has('screenshot')) return false

  const ms = Number(params.get('screenshot')) || 1500

  const img = new Image()
  img.alt = ''
  img.style.cssText = 'position:absolute;width:1px;height:1px;opacity:0;pointer-events:none'
  img.src = `/__hold?ms=${ms}`

  document.addEventListener('DOMContentLoaded', () => {
    document.body.appendChild(img)

    // Render everything at its settled state. Chart lines and bars arrive
    // through an entrance animation, and a headless capture can land before
    // that animation has advanced — leaving an empty panel in the image.
    document.body.classList.add('fi-static')
  })

  return true
}
