/*
 * An axios adapter that answers from the demo dataset instead of the
 * network. Installed as the global axios default so both the RESTClient
 * instance and the couple of places that use bare axios (ping, session
 * touch) are covered.
 */

import { ROUTES, fallback } from './handlers'

/** Strip the configured API root so routes can match on the bare path. */
function toPath (url) {
  const root = window.appConfig && window.appConfig.nzymeApiUri
  let path = url

  if (root && path.startsWith(root)) {
    path = path.slice(root.length)
  }

  // Drop any leftover origin and the query string.
  path = path.replace(/^https?:\/\/[^/]+/, '').replace(/\?.*$/, '')
  path = path.replace(/^\/api/, '')

  if (!path.startsWith('/')) path = '/' + path

  return path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path
}

/** Demo-only switches taken from the query string. */
function demoFlags () {
  return new Set(
    Array.from(new URLSearchParams(window.location.search).keys())
  )
}

function resolve (method, path, params, data, headers) {
  for (const [routeMethod, pattern, handler] of ROUTES) {
    if (routeMethod !== method) continue
    const match = pattern.exec(path)
    if (match) {
      try {
        return { status: 200, data: handler(match, params || {}, data, demoFlags(), headers || {}) }
      } catch (e) {
        // Handlers signal a real HTTP status by throwing with `demoStatus`.
        return { status: e.demoStatus || 500, data: { message: e.message } }
      }
    }
  }

  // Writes with no fixture succeed quietly so forms don't dead-end.
  if (method !== 'GET') {
    return { status: 200, data: {} }
  }

  return { status: 200, data: fallback(path) }
}

/*
 * Latency, so the UI's loading states are actually visible in the demo.
 *
 * `?latency=0` turns it off — screenshot tooling and tests want the settled
 * page, not a spinner. Any other number overrides the base delay in ms.
 */
function latencyScale () {
  const param = new URLSearchParams(window.location.search).get('latency')
  if (param === null) return 1
  const parsed = Number(param)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 1
}

function delayFor (path) {
  const scale = latencyScale()
  if (scale === 0) return 0
  if (path === '/ping' || path.endsWith('/touch')) return 0
  return (90 + (path.length % 7) * 25) * scale
}

export function demoAdapter (config) {
  const method = (config.method || 'get').toUpperCase()
  const path = toPath(config.url || '')

  let body = config.data
  if (typeof body === 'string') {
    try { body = JSON.parse(body) } catch (e) { /* leave as-is */ }
  }

  const result = resolve(method, path, config.params, body, config.headers)

  return new Promise((succeed, fail) => {
    setTimeout(() => {
      const response = {
        data: result.data,
        status: result.status,
        statusText: result.status === 200 ? 'OK' : 'Error',
        headers: { 'content-type': 'application/json' },
        config,
        request: { demo: true }
      }

      if (result.status >= 400) {
        // Shaped like a real axios error so existing error handlers work.
        const error = new Error(`Request failed with status code ${result.status}`)
        error.response = response
        error.config = config
        error.isAxiosError = true
        fail(error)
        return
      }

      succeed(response)
    }, delayFor(path))
  })
}
