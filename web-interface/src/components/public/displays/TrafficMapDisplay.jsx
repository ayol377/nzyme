import React from 'react'
import numeral from 'numeral'

import { countryName } from '../../../util/CountryNames'
import { countryCentroid } from '../../../util/CountryCentroids'
import { hasLandNear } from '../../ethernet/l4/trafficmap/landPresence'
import { projectToCell, CELL_SIZE } from '../../ethernet/l4/trafficmap/projection'
import { WorldDotMap } from '../../../ds-ext'

/* Same ramps and lattice the console's traffic map uses, so a board and the
   page behind it read as one picture. Hue is direction, brightness is volume:
   inbound-dominant destinations are cool and ordinary, outbound-dominant ones
   are warm, because sending far more than you receive is the thing a wall
   should catch your eye with. */
const RAMP_IN = ['#3f5570', '#48708f', '#5490b0', '#63b0cf', '#7fd2ec']
const RAMP_OUT = ['#7a6a5e', '#a58a76', '#e2af85', '#f0a95c', '#e8483b']
const RAMP = RAMP_OUT
const MAP_COLS = 150
const MAP_ROWS = 75

function bytes (n) {
  return numeral(n).format('0.0 b')
}

/* Rows rank by total traffic, and both directions are shown. Whichever moved
   more is brightened, so the shape of a row reads before the numbers do. */
function dominantOut (row) {
  return (row.bytes_out || 0) > (row.bytes_in || 0)
}

function strengthFor (value, max) {
  if (!max || value <= 0) return 0
  return Math.min(1, Math.log10(value + 1) / Math.log10(max + 1))
}

/**
 * Traffic board.
 *
 * The map is the ground rather than a panel on it: it runs edge to edge and
 * the figures and rankings float over it on glass. A scrim keeps the middle
 * of the map, where the type sits, from competing with it.
 */
export default function TrafficMapDisplay ({ data }) {
  const countries = data.countries || []
  const asns = data.asns || []
  const maxBytes = countries.length > 0 ? countries[0].bytes : 0

  /* The bundled GeoIP database carries no coordinates, so position comes from
     the country code. Real coordinates still win when a database has them. */
  const located = countries
    .map((c) => {
      const centroid = countryCentroid(c.country_code)
      return {
        ...c,
        longitude: c.longitude == null ? (centroid ? centroid[0] : null) : c.longitude,
        latitude: c.latitude == null ? (centroid ? centroid[1] : null) : c.latitude
      }
    })
    .filter((c) => c.longitude != null && c.latitude != null)

  const mappable = located.filter((c) => hasLandNear(c.longitude, c.latitude))
  const pinned = located
    .filter((c) => !hasLandNear(c.longitude, c.latitude))
    .map((c) => ({ ...c, at: projectToCell(c.longitude, c.latitude, MAP_COLS, MAP_ROWS) }))

  const toHotspot = (c) => ({
    lon: c.longitude,
    lat: c.latitude,
    strength: strengthFor(c.bytes, maxBytes),
    sigma: 4
  })

  const outboundHeavy = (c) => (c.bytes_out || 0) > (c.bytes_in || 0)

  const hotspotsIn = mappable.filter((c) => !outboundHeavy(c)).map(toHotspot)
  const hotspotsOut = mappable.filter(outboundHeavy).map(toHotspot)

  return (
    <React.Fragment>
      <div className="fi-wall-mapground">
        <WorldDotMap base="#1b2331"
                     ramp={RAMP_IN}
                     glow="rgba(90, 170, 220, 0.16)"
                     hotspots={hotspotsIn}
                     cols={MAP_COLS}
                     rows={MAP_ROWS} />

        {/* Outbound layer over the top, transparent base so the landmass is
            only drawn once. */}
        <div className="fi-tm-map-layer">
          <WorldDotMap base="transparent"
                       ramp={RAMP_OUT}
                       hotspots={hotspotsOut}
                       cols={MAP_COLS}
                       rows={MAP_ROWS} />
        </div>

        {pinned.some((c) => c.at) && (
          <svg className="fi-tm-map-added"
               viewBox={`0 0 ${MAP_COLS * CELL_SIZE} ${MAP_ROWS * CELL_SIZE}`}
               aria-hidden="true">
            {pinned.filter((c) => c.at).map((c) => {
              const strength = strengthFor(c.bytes, maxBytes)
              const shade = RAMP[Math.min(RAMP.length - 1, Math.floor(strength * RAMP.length))]

              return (
                <circle key={c.country_code}
                        cx={c.at.cx}
                        cy={c.at.cy}
                        r={2.0 + strength * 2.0}
                        fill={shade}
                        opacity={0.95} />
              )
            })}
          </svg>
        )}
      </div>

      <div className="fi-wall-mapscrim" />
    </React.Fragment>
  )
}

/** The figures and rankings that float over the map. */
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
