import React, { useContext, useEffect, useState } from 'react'
import numeral from 'numeral'
import moment from 'moment'

import VlanService from '../../../services/ethernet/VlanService'
import { TapContext } from '../../../App'
import useSelectedTenant from '../../system/tenantselector/useSelectedTenant'
import usePageTitle from '../../../util/UsePageTitle'
import { disableTapSelector, enableTapSelector } from '../../misc/TapSelector'
import { Presets } from '../../shared/timerange/TimeRange'
import CardTitleWithControls from '../../shared/CardTitleWithControls'
import LoadingSpinner from '../../misc/LoadingSpinner'
import { Table, Th, Td, EmptyState, Alert, Stat } from '../../../ds-ext'

const vlanService = new VlanService()

function bytes (n) {
  return numeral(n).format('0.0 b')
}

export default function VlanPage () {
  usePageTitle('VLANs')

  const [organizationId, tenantId] = useSelectedTenant()

  const tapContext = useContext(TapContext)
  const selectedTaps = tapContext.taps

  const [timeRange, setTimeRange] = useState(Presets.RELATIVE_HOURS_24)
  const [vlans, setVlans] = useState(null)

  useEffect(() => {
    enableTapSelector(tapContext)
    return () => disableTapSelector(tapContext)
  }, [tapContext])

  useEffect(() => {
    setVlans(null)
    if (organizationId && tenantId) {
      vlanService.findAll(organizationId, tenantId, timeRange, selectedTaps, setVlans)
    }
  }, [organizationId, tenantId, timeRange, selectedTaps])

  const share = (row) => {
    if (!vlans.bytes_total) return 0
    return (row.bytes_total / vlans.bytes_total) * 100
  }

  const body = () => {
    if (!vlans) {
      return <LoadingSpinner />
    }

    if (vlans.vlans.length === 0) {
      return (
        <EmptyState>
          No traffic was recorded during the selected time range.
        </EmptyState>
      )
    }

    return (
      <React.Fragment>
        {!vlans.tagged_traffic_seen && (
          <div className="fi-row fi-mt-3">
            <div className="fi-col-12">
              <Alert kind="warning">
                Every session in this range arrived untagged. If this tap watches a trunk port,
                check that <code>capture_vlan_tagged</code> is not set to false in its
                configuration — a tap that is not capturing tagged frames sees only the native
                VLAN, and the rest of the link is discarded before it reaches the tap.
              </Alert>
            </div>
          </div>
        )}

        <div className="fi-row fi-mt-3">
          <div className="fi-col-12">
            <div className="fi-card">
              <div className="fi-card-body">
                <CardTitleWithControls title="VLANs"
                                       timeRange={timeRange}
                                       setTimeRange={setTimeRange} />

                <Table>
                  <thead>
                    <tr>
                      <Th>VLAN</Th>
                      <Th numeric>Traffic</Th>
                      <Th numeric>Share</Th>
                      <Th numeric>Sessions</Th>
                      <Th numeric>Internal addresses</Th>
                      <Th numeric>External destinations</Th>
                      <Th>First seen</Th>
                      <Th>Last seen</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {vlans.vlans.map((v, i) => (
                      <tr key={v.vlan_id === null ? 'untagged' : v.vlan_id}>
                        <Td strong>
                          {v.vlan_id === null
                            ? <span className="fi-text-muted">Untagged</span>
                            : <span className="machine-data">{v.vlan_id}</span>}
                        </Td>
                        <Td numeric mono>{bytes(v.bytes_total)}</Td>
                        <Td numeric mono>{numeral(share(v)).format('0.0')}%</Td>
                        <Td numeric mono>{numeral(v.session_count).format('0,0')}</Td>
                        <Td numeric mono>{numeral(v.internal_addresses).format('0,0')}</Td>
                        <Td numeric mono>{numeral(v.external_destinations).format('0,0')}</Td>
                        <Td mono>{moment(v.first_seen).format()}</Td>
                        <Td mono>{moment(v.last_seen).format()}</Td>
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
        <div className="fi-col-9">
          <h1>VLANs</h1>
        </div>

        <div className="fi-col-3">
          {vlans && (
            <div className="fi-tm-side">
              <Stat label="VLANs seen"
                    value={String(vlans.vlans.filter((v) => v.vlan_id !== null).length)}
                    size="lg" />
            </div>
          )}
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-12">
          <Alert kind="info">
            A session carries the VLAN of the frames the tap observed for it. Traffic a router
            moves between VLANs is seen once on each side, as two sessions with different
            endpoints, so a routed conversation appears under both VLANs rather than as one
            crossing between them. Identifying inter-VLAN routing needs a per-direction tag that
            a single observation point cannot provide.
          </Alert>
        </div>
      </div>

      {body()}
    </React.Fragment>
  )
}
