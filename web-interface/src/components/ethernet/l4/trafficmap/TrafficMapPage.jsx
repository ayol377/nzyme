import React, { useContext, useEffect, useState } from 'react'
import numeral from 'numeral'

import TrafficMapService from '../../../../services/ethernet/TrafficMapService'
import { TapContext } from '../../../../App'
import useSelectedTenant from '../../../system/tenantselector/useSelectedTenant'
import usePageTitle from '../../../../util/UsePageTitle'
import { disableTapSelector, enableTapSelector } from '../../../misc/TapSelector'
import { Presets } from '../../../shared/timerange/TimeRange'
import CardTitleWithControls from '../../../shared/CardTitleWithControls'
import ApiRoutes from '../../../../util/ApiRoutes'
import LoadingSpinner from '../../../misc/LoadingSpinner'
import { countryName } from '../../../../util/CountryNames'
import { countryCentroid } from '../../../../util/CountryCentroids'
import { hasLandNear } from './landPresence'
import { projectToCell, projectToMapPercent, CELL_SIZE } from './projection'
import {
  WorldDotMap, BucketLegend, Stat, Alert, Table, Th, Td, EmptyState
} from '../../../../ds-ext'

const trafficMapService = new TrafficMapService()

/* Grid the dot map is drawn on. One SVG circle is rendered per land cell,
   twice over, so this trades detail against node count — and no realistic
   grid resolves a territory the size of the Maldives. Those get a marker
   instead. */
const MAP_COLS = 150
const MAP_ROWS = 75

/* Two ramps, because a destination has two things worth knowing at once.
 *
 * Hue carries which way the bytes went. Most traffic is inbound — a browser
 * asks for a page and receives it — so inbound is the cool, quiet family and
 * the map is mostly blue when nothing unusual is happening. Outbound-dominant
 * destinations take the warm family: sending far more than you receive is the
 * shape exfiltration has, and it should be the thing that catches the eye.
 *
 * Intensity within each ramp still carries volume, so a large ordinary
 * download does not look like an incident. */
const RAMP_IN = ['#3f5570', '#48708f', '#5490b0', '#63b0cf', '#7fd2ec']
const RAMP_OUT = ['#7a6a5e', '#a58a76', '#e2af85', '#f0a95c', '#e8483b']

/* Kept for the pinned-dot fallback and anything that needs one scale. */
const RAMP = RAMP_OUT

function bytes (n) {
  return numeral(n).format('0.0 b')
}

/* Rows rank by total traffic and show both directions. Whichever moved more
   is brightened, so a row that mostly uploads is visible before you read the
   numbers. */
function dominantOut (row) {
  return (row.bytes_out || 0) > (row.bytes_in || 0)
}

function DirectionCells ({ row }) {
  const out = dominantOut(row)

  return (
    <React.Fragment>
      <Td numeric mono>
        <span className={out ? 'fi-dir-lead' : 'fi-dir-quiet'}>{bytes(row.bytes_out)}</span>
      </Td>
      <Td numeric mono>
        <span className={out ? 'fi-dir-quiet' : 'fi-dir-lead'}>{bytes(row.bytes_in)}</span>
      </Td>
    </React.Fragment>
  )
}

/** Volume drives dot intensity. Bytes span orders of magnitude, so the
 *  scale is logarithmic — otherwise one large destination flattens
 *  everything else to nothing. */
function strengthFor (value, max) {
  if (!max || value <= 0) return 0
  return Math.min(1, Math.log10(value + 1) / Math.log10(max + 1))
}

export default function TrafficMapPage () {
  usePageTitle('Traffic Map')

  const [organizationId, tenantId] = useSelectedTenant()

  const tapContext = useContext(TapContext)
  const selectedTaps = tapContext.taps

  const [timeRange, setTimeRange] = useState(Presets.RELATIVE_HOURS_24)
  const [trafficMap, setTrafficMap] = useState(null)
  const [hovered, setHovered] = useState(null)

  useEffect(() => {
    enableTapSelector(tapContext)
    return () => disableTapSelector(tapContext)
  }, [tapContext])

  useEffect(() => {
    setTrafficMap(null)
    if (organizationId && tenantId) {
      trafficMapService.getTrafficMap(organizationId, tenantId, timeRange, selectedTaps, setTrafficMap)
    }
  }, [organizationId, tenantId, timeRange, selectedTaps])

  const body = () => {
    if (!trafficMap) {
      return <LoadingSpinner />
    }

    const { sites, flows, countries, asns, totals } = trafficMap

    if (!countries || countries.length === 0) {
      return (
        <EmptyState>
          No externally-destined traffic was recorded during the selected time range.
        </EmptyState>
      )
    }

    const maxBytes = countries[0].bytes

    /* The GeoIP database nzyme ships carries no coordinates, so the API
       returns a country code and nothing to plot it with. Fall back to the
       country's centroid, and keep whatever the lookup did return in case a
       future database supplies real positions. */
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

    /* The base map is built from Natural Earth's 110m land layer, which has
       no geometry at all for very small territories — the Maldives is simply
       absent from it. Left alone, such a destination's falloff would light up
       the nearest coastline instead and hand its traffic to the wrong
       country, so those are held back and reported on their own. */
    const mappable = located.filter((c) => hasLandNear(c.longitude, c.latitude))

    /* Too small to survive the rasterisation, so a dot is drawn for them.
       The projection and the cell lattice are the map's own, so an added dot
       is indistinguishable from one the map produced itself. */
    const pinned = located
      .filter((c) => !hasLandNear(c.longitude, c.latitude))
      .map((c) => ({ ...c, at: projectToCell(c.longitude, c.latitude, MAP_COLS, MAP_ROWS) }))

    /* Every located country gets an invisible hit target on the map's own
       lattice. The dots the map draws are a rasterised field rather than one
       shape per country, so there is nothing under the cursor to hover; this
       supplies it. */
    const targets = located
      .map((c) => ({
        ...c,
        at: projectToCell(c.longitude, c.latitude, MAP_COLS, MAP_ROWS),
        pct: projectToMapPercent(c.longitude, c.latitude, MAP_COLS, MAP_ROWS)
      }))
      .filter((c) => c.at && c.pct)

    /* A destination is drawn on the layer matching whichever direction moved
       more bytes. Ties and rows with no split fall to inbound, which is the
       ordinary case. */
    const toHotspot = (c) => ({
      lon: c.longitude,
      lat: c.latitude,
      strength: strengthFor(c.bytes, maxBytes),
      // Country centroids are coarse, so the falloff is wide enough to read
      // as a region rather than a point — but not so wide that it spills
      // across a border and misattributes the traffic.
      sigma: 4
    })

    const outboundHeavy = (c) => (c.bytes_out || 0) > (c.bytes_in || 0)

    const hotspotsIn = mappable.filter((c) => !outboundHeavy(c)).map(toHotspot)
    const hotspotsOut = mappable.filter(outboundHeavy).map(toHotspot)

    return (
      <React.Fragment>
        <div className="fi-row fi-mt-3">
          <div className="fi-col-12">
            <div className="fi-card">
              <div className="fi-card-body">
                <CardTitleWithControls title="Destinations"
                                       timeRange={timeRange}
                                       setTimeRange={setTimeRange}
                                       helpLink="https://go.nzyme.org/l4" />

                <div className="fi-row">
                  <div className="fi-col-9">
                    <div className="fi-tm-map">
                      {/* Land plus the inbound layer, then the outbound layer
                          stacked over it with a transparent base so the
                          landmass is not drawn twice. */}
                      <WorldDotMap base="#1b2331"
                                   ramp={RAMP_IN}
                                   glow="rgba(90, 170, 220, 0.16)"
                                   hotspots={hotspotsIn}
                                   cols={MAP_COLS}
                                   rows={MAP_ROWS} />

                      <div className="fi-tm-map-layer">
                        <WorldDotMap base="transparent"
                                     ramp={RAMP_OUT}
                                     hotspots={hotspotsOut}
                                     cols={MAP_COLS}
                                     rows={MAP_ROWS} />
                      </div>

                      {/* Hit targets and the ring for whichever is hovered. */}
                      <svg className="fi-tm-map-hit"
                           viewBox={`0 0 ${MAP_COLS * CELL_SIZE} ${MAP_ROWS * CELL_SIZE}`}
                           onMouseLeave={() => setHovered(null)}>
                        {targets.map((c) => (
                          <g key={c.country_code}>
                            {hovered && hovered.country_code === c.country_code && (
                              <circle className="fi-tm-ring"
                                      cx={c.at.cx}
                                      cy={c.at.cy}
                                      r={14}
                                      fill="none"
                                      stroke={RAMP[Math.min(RAMP.length - 1,
                                        Math.floor(strengthFor(c.bytes, maxBytes) * RAMP.length))]}
                                      strokeWidth={1.5} />
                            )}

                            <circle cx={c.at.cx}
                                    cy={c.at.cy}
                                    r={16}
                                    fill="transparent"
                                    onMouseEnter={() => setHovered(c)} />
                          </g>
                        ))}
                      </svg>

                      {hovered && (
                        <div className="fi-tm-tip"
                             style={{ left: `${hovered.pct.x}%`, top: `${hovered.pct.y}%` }}>
                          <span className="fi-tm-tip-name">
                            {countryName(hovered.country_code)}
                          </span>
                          {hovered.city && (
                            <span className="fi-tm-tip-city">{hovered.city}</span>
                          )}
                          <span className="fi-tm-tip-value">{bytes(hovered.bytes)}</span>
                          <span className="fi-tm-tip-meta">
                            {bytes(hovered.bytes_out)} out · {bytes(hovered.bytes_in)} in
                          </span>
                          <span className="fi-tm-tip-meta">
                            {numeral(hovered.sessions).format('0,0')} session{hovered.sessions === 1 ? '' : 's'}
                          </span>
                        </div>
                      )}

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
                                      opacity={0.95}>
                                <title>{`${countryName(c.country_code)} — ${bytes(c.bytes)}`}</title>
                              </circle>
                            )
                          })}
                        </svg>
                      )}
                    </div>
                  </div>

                  <div className="fi-col-3">
                    <div className="fi-tm-side">
                      <Stat label="Egress"
                            value={bytes(totals.egress_bytes)}
                            size="lg" />

                      <Stat label="Ingress"
                            value={bytes(totals.ingress_bytes)}
                            size="lg" />

                      <Stat label="Internal"
                            value={bytes(totals.internal_bytes)}
                            size="lg" />

                      <Stat label="Countries reached"
                            value={String(totals.country_count)}
                            max={String(totals.site_count) + ' sites'} />

                      <BucketLegend buckets={[
                        { color: RAMP_IN[4], label: 'Mostly arriving' },
                        { color: RAMP_OUT[4], label: 'Mostly leaving' }
                      ]} />

                      <p className="fi-text-faint">
                        Colour shows which way the bytes went; brightness shows how many.
                      </p>

                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-6">
            <div className="fi-card">
              <div className="fi-card-body">
                <CardTitleWithControls title="Top destination countries" slim={true} hideTimeRange={true} />

                <Table>
                  <thead>
                    <tr>
                      <Th>Country</Th>
                      <Th numeric>Leaving</Th>
                      <Th numeric>Arriving</Th>
                      <Th numeric>Total</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {countries.slice(0, 10).map((c) => (
                      <tr key={c.country_code}>
                        <Td strong>{countryName(c.country_code)}</Td>
                        <DirectionCells row={c} />
                        <Td numeric mono>{bytes(c.bytes)}</Td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </div>
          </div>

          <div className="fi-col-6">
            <div className="fi-card">
              <div className="fi-card-body">
                <CardTitleWithControls title="Top destination networks" slim={true} hideTimeRange={true} />

                <Table>
                  <thead>
                    <tr>
                      <Th>Autonomous system</Th>
                      <Th numeric>Leaving</Th>
                      <Th numeric>Arriving</Th>
                      <Th numeric>Total</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {asns.slice(0, 10).map((a) => (
                      <tr key={a.asn_number}>
                        <Td strong>AS{a.asn_number} · {a.asn_name}</Td>
                        <DirectionCells row={a} />
                        <Td numeric mono>{bytes(a.bytes)}</Td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </div>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-12">
            <div className="fi-card">
              <div className="fi-card-body">
                <CardTitleWithControls title="Sites" slim={true} hideTimeRange={true} />

                <Table>
                  <thead>
                    <tr>
                      <Th>Site</Th>
                      <Th numeric>Taps</Th>
                      <Th numeric>Egress</Th>
                      <Th numeric>Ingress</Th>
                      <Th numeric>Internal</Th>
                      <Th numeric>Sessions</Th>
                      <Th>Coordinates</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {sites.map((s) => (
                      <tr key={s.id}>
                        <Td strong>
                          <a href={ApiRoutes.LOCATIONS.DETAILS(s.id)}>{s.name}</a>
                        </Td>
                        <Td numeric mono>{s.tap_count}</Td>
                        <Td numeric mono>{bytes(s.egress_bytes)}</Td>
                        <Td numeric mono>{bytes(s.ingress_bytes)}</Td>
                        <Td numeric mono>{bytes(s.internal_bytes)}</Td>
                        <Td numeric mono>{numeral(s.external_sessions + s.internal_sessions).format('0,0')}</Td>
                        <Td mono>{s.latitude.toFixed(4)}, {s.longitude.toFixed(4)}</Td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </div>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-12">
            <div className="fi-card">
              <div className="fi-card-body">
                <CardTitleWithControls title="Flows" titleNote="out and in are byte direction" slim={true} hideTimeRange={true} />

                <Table dense>
                  <thead>
                    <tr>
                      <Th>Site</Th>
                      <Th>Destination</Th>
                      <Th>Autonomous system</Th>
                      <Th>Opened by</Th>
                      <Th numeric>Out</Th>
                      <Th numeric>In</Th>
                      <Th numeric>Total</Th>
                      <Th numeric>Sessions</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {flows.map((f, i) => (
                      <tr key={i}>
                        <Td>{f.site_name}</Td>
                        <Td strong>
                          <span className={`fi fi-${f.country_code.toLowerCase()} flag-inline`} />{' '}
                          {countryName(f.country_code)}
                        </Td>
                        <Td mono>AS{f.asn_number} · {f.asn_name}</Td>
                        <Td>
                          <span className="fi-chip" data-mono="true"
                                title={f.direction === 'EGRESS'
                                  ? 'Connection opened from inside the network'
                                  : 'Connection opened from outside the network'}>
                            {f.direction === 'EGRESS' ? 'Inside' : 'Outside'}
                          </span>
                        </Td>
                        <Td numeric mono>{bytes(f.bytes_out)}</Td>
                        <Td numeric mono>{bytes(f.bytes_in)}</Td>
                        <Td numeric mono>{bytes(f.bytes)}</Td>
                        <Td numeric mono>{numeral(f.sessions).format('0,0')}</Td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
    )
  }

  return (
    <React.Fragment>
      <div className="fi-row">
        <div className="fi-col-12">
          <h1>Traffic Map</h1>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-12">
          <Alert kind="info">
            Internal addresses cannot be geolocated, so each one is placed at the site whose tap
            observed it. The bundled GeoIP database resolves country and network only, with no
            coordinates, so external endpoints are drawn at the centre of the country they resolve
            to — a destination is placed to the country, not to a city. IPv6 flows are not captured
            and do not appear here.
          </Alert>
        </div>
      </div>

      {body()}
    </React.Fragment>
  )
}
