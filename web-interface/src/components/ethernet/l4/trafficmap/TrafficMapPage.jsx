import React, { Suspense, useContext, useEffect, useState } from 'react'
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
import { trafficGlobe } from '../../../shared/maps/trafficGlobe'
import {
  Stat, Alert, Table, Th, Td, EmptyState
} from '../../../../ds-ext'

const trafficMapService = new TrafficMapService()

const ConnectionGlobe = React.lazy(() => import('../../../shared/maps/ConnectionGlobe'))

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

export default function TrafficMapPage () {
  usePageTitle('Traffic Map')

  const [organizationId, tenantId] = useSelectedTenant()

  const tapContext = useContext(TapContext)
  const selectedTaps = tapContext.taps

  const [timeRange, setTimeRange] = useState(Presets.RELATIVE_HOURS_24)
  const [trafficMap, setTrafficMap] = useState(null)
  const [selected, setSelected] = useState(null)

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

    const globe = trafficGlobe({ sites, countries, flows })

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
                    <Suspense fallback={<LoadingSpinner />}>
                      <ConnectionGlobe origins={globe.origins}
                                       points={globe.points}
                                       flows={globe.flows}
                                       selectedId={selected}
                                       onSelect={(p) => setSelected(p ? p.id : null)}
                                       height={520} />
                    </Suspense>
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
