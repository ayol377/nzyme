/* global window */
import React, { Suspense, useEffect, useRef, useState } from 'react'
import numeral from 'numeral'

import { countryName } from '../../../util/CountryNames'
import { trafficGlobe } from '../../shared/maps/trafficGlobe'

const ConnectionGlobe = React.lazy(() => import('../../shared/maps/ConnectionGlobe'))

function bytes (n) {
  return numeral(n).format('0.0 b')
}

/* Rows rank by total traffic, and both directions are shown. Whichever moved
   more is brightened, so the shape of a row reads before the numbers do. */
function dominantOut (row) {
  return (row.bytes_out || 0) > (row.bytes_in || 0)
}

/** The height the globe's cell gives it, which the layout decides. */
function useCellHeight () {
  const ref = useRef(null)
  const [height, setHeight] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const measure = () => setHeight(Math.floor(el.clientHeight))
    measure()
    const observer = new window.ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return [ref, height]
}

/**
 * Traffic board globe.
 *
 * The board is three columns at wall sizes: the figures on the left, the
 * globe in the middle at the full height, the rankings on the right, so no
 * panel ever covers the sphere (see wall.css). The globe turns slowly. It is
 * drawn only from the board's own payload (sites with their coordinates,
 * per-country totals), never from an authenticated endpoint. The payload has
 * no per-site breakdown, so each site's arcs are shaped by the country's
 * total and carry no hover label of their own; a country's dot shows its
 * totals.
 */
export default function TrafficMapDisplay ({ data }) {
  const [ref, height] = useCellHeight()
  const globe = trafficGlobe({ sites: data.sites, countries: data.countries })

  return (
    <div className="fi-mapwall-globe" ref={ref}>
      {height > 0 && (
        <Suspense fallback={null}>
          <ConnectionGlobe origins={globe.origins}
                           points={globe.points}
                           flows={globe.flows}
                           selectedId={null}
                           onSelect={() => {}}
                           height={height}
                           spin={true}
                           controls={false}
                           flowLabels={false} />
        </Suspense>
      )}
    </div>
  )
}

/** The figures (left column) and rankings (right column) beside the globe. */
export function TrafficMapOverlay ({ data }) {
  const countries = data.countries || []
  const asns = data.asns || []

  return (
    <React.Fragment>
      <div className="fi-wall-figures fi-wall-glass">
        <div className="fi-wall-figure">
          <span className="fi-wall-figure-value">{bytes(data.egress_bytes)}</span>
          <span className="fi-wall-figure-label">Leaving the network</span>
        </div>

        <div className="fi-wall-figure">
          <span className="fi-wall-figure-value">{bytes(data.ingress_bytes)}</span>
          <span className="fi-wall-figure-label">Arriving</span>
        </div>

        <div className="fi-wall-figure">
          <span className="fi-wall-figure-value">{bytes(data.internal_bytes)}</span>
          <span className="fi-wall-figure-label">Stayed inside</span>
        </div>

        <div className="fi-wall-figure">
          <span className="fi-wall-figure-value">{data.country_count}</span>
          <span className="fi-wall-figure-label">Countries reached</span>
        </div>
      </div>

      <div className="fi-wall-ranks">
        <section className="fi-wall-panel fi-wall-glass">
          <h2 className="fi-wall-panel-title">Top destinations</h2>
          <p className="fi-wall-hint">↑ leaving · ↓ arriving · ranked by total</p>
          <ol className="fi-wall-rank">
            {countries.slice(0, 8).map((c) => (
              <li key={c.country_code}>
                <span className="fi-wall-rank-name">{countryName(c.country_code)}</span>
                <span className="fi-wall-rank-pair">
                  <span className={'fi-wall-rank-out' + (dominantOut(c) ? ' lead' : '')}>
                    ↑ {bytes(c.bytes_out)}
                  </span>
                  <span className={'fi-wall-rank-in' + (dominantOut(c) ? '' : ' lead')}>
                    ↓ {bytes(c.bytes_in)}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="fi-wall-panel fi-wall-glass">
          <h2 className="fi-wall-panel-title">Top networks</h2>
          <ol className="fi-wall-rank">
            {asns.slice(0, 8).map((a) => (
              <li key={a.asn_number}>
                <span className="fi-wall-rank-name">{a.asn_name}</span>
                <span className="fi-wall-rank-pair">
                  <span className={'fi-wall-rank-out' + (dominantOut(a) ? ' lead' : '')}>
                    ↑ {bytes(a.bytes_out)}
                  </span>
                  <span className={'fi-wall-rank-in' + (dominantOut(a) ? '' : ' lead')}>
                    ↓ {bytes(a.bytes_in)}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </React.Fragment>
  )
}
