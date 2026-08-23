import React, { useContext, useEffect, useState } from 'react'
import numeral from 'numeral'
import moment from 'moment'

import Dot11MonitoredClientsService from '../../../../services/Dot11MonitoredClientsService'
import { TapContext } from '../../../../App'
import useSelectedTenant from '../../../system/tenantselector/useSelectedTenant'
import usePageTitle from '../../../../util/UsePageTitle'
import { disableTapSelector, enableTapSelector } from '../../../misc/TapSelector'
import { Presets } from '../../../shared/timerange/TimeRange'
import CardTitleWithControls from '../../../shared/CardTitleWithControls'
import LoadingSpinner from '../../../misc/LoadingSpinner'
import ApiRoutes from '../../../../util/ApiRoutes'
import Dot11MacAddress from '../../../shared/context/macs/Dot11MacAddress'
import { Stat, Table, Th, Td, EmptyState, Pagination, Alert } from '../../../../ds-ext'

const service = new Dot11MonitoredClientsService()

const PAGE_SIZE = 25

export default function MonitoredClientsPage () {
  usePageTitle('Monitored Network Clients')

  const [organizationId, tenantId] = useSelectedTenant()

  const tapContext = useContext(TapContext)
  const selectedTaps = tapContext.taps

  const [timeRange, setTimeRange] = useState(Presets.RELATIVE_MINUTES_15)
  const [result, setResult] = useState(null)
  const [page, setPage] = useState(1)

  /* Null means every monitored network. Selecting one narrows the table only —
     the counts above always describe the whole tenant, so the numbers do not
     move when you drill in. */
  const [networkId, setNetworkId] = useState(null)

  useEffect(() => {
    enableTapSelector(tapContext)
    return () => disableTapSelector(tapContext)
  }, [tapContext])

  useEffect(() => {
    setResult(null)
    if (organizationId && tenantId) {
      service.findClients(organizationId, tenantId, timeRange, selectedTaps,
        PAGE_SIZE, (page - 1) * PAGE_SIZE, networkId, setResult)
    }
  }, [organizationId, tenantId, timeRange, selectedTaps, page, networkId])

  useEffect(() => { setPage(1) }, [networkId, timeRange, selectedTaps])

  const selectNetwork = (id) => (e) => {
    e.preventDefault()
    setNetworkId(networkId === id ? null : id)
  }

  const networkCards = () => {
    if (result.networks.length === 0) {
      return (
        <EmptyState>
          No networks are being monitored for this tenant. Add one under
          {' '}<a href={ApiRoutes.DOT11.MONITORING.SSIDS.INDEX}>WiFi &rarr; Monitoring</a>.
        </EmptyState>
      )
    }

    return (
      <div className="fi-row">
        {result.networks.map((n) => (
          <div className="fi-col-3" key={n.monitored_network_id}>
            <a href="#"
               className={'fi-monitored-network' + (networkId === n.monitored_network_id ? ' active' : '')}
               onClick={selectNetwork(n.monitored_network_id)}>
              <Stat label={n.ssid}
                    value={numeral(n.client_count).format('0,0')}
                    size="lg" />

              <span className="fi-text-muted">
                {numeral(n.bssid_count).format('0,0')} access
                point{n.bssid_count === 1 ? '' : 's'}
              </span>

              {n.unexpected_client_count > 0 && (
                <span className="fi-chip" data-tone="danger">
                  {numeral(n.unexpected_client_count).format('0,0')} on unexpected BSSIDs
                </span>
              )}

              {!n.enabled && (
                <span className="fi-chip">Monitoring disabled</span>
              )}
            </a>
          </div>
        ))}
      </div>
    )
  }

  const clientTable = () => {
    if (result.clients.length === 0) {
      return (
        <EmptyState>
          No clients were seen connected to a monitored network during the selected time range.
        </EmptyState>
      )
    }

    return (
      <React.Fragment>
        <Table>
          <thead>
            <tr>
              <Th>Client</Th>
              <Th>Connected to</Th>
              <Th>Network</Th>
              <Th numeric>Signal</Th>
              <Th>Last seen</Th>
            </tr>
          </thead>
          <tbody>
            {result.clients.map((c, i) => (
              <tr key={`${c.monitored_network_id}-${c.bssid.address}-${c.client.address}-${i}`}>
                <Td>
                  <Dot11MacAddress addressWithContext={c.client}
                                   href={ApiRoutes.DOT11.CLIENTS.DETAILS(c.client.address)}
                                   withAssetName showOui />
                  {(c.client_hostname || c.client_ip_address) && (
                    <div className="fi-text-muted">
                      {c.client_hostname}
                      {c.client_hostname && c.client_ip_address && ' · '}
                      {c.client_ip_address}
                    </div>
                  )}
                </Td>
                <Td>
                  <Dot11MacAddress addressWithContext={c.bssid}
                                   href={ApiRoutes.DOT11.NETWORKS.BSSIDS.DETAILS(c.bssid.address)}
                                   withAssetName showOui />
                </Td>
                <Td>
                  {c.ssid}{' '}
                  {!c.expected_bssid && (
                    <span className="fi-chip" data-tone="danger" title="This BSSID is not on the monitored network's approved list.">
                      Unexpected BSSID
                    </span>
                  )}
                </Td>
                <Td numeric mono>
                  {c.signal_strength_average === null || c.signal_strength_average === undefined
                    ? '–'
                    : `${numeral(c.signal_strength_average).format('0')} dBm`}
                </Td>
                <Td mono title={c.last_seen}>{moment(c.last_seen).format()}</Td>
              </tr>
            ))}
          </tbody>
        </Table>

        <Pagination page={page}
                    totalPages={Math.ceil(result.client_rows_total / PAGE_SIZE)}
                    onPage={setPage} />
      </React.Fragment>
    )
  }

  const body = () => {
    if (!result) {
      return <LoadingSpinner />
    }

    const selected = networkId
      ? result.networks.find((n) => n.monitored_network_id === networkId)
      : null

    return (
      <React.Fragment>
        <div className="fi-row fi-mt-3">
          <div className="fi-col-12">
            <div className="fi-card">
              <div className="fi-card-body">
                <CardTitleWithControls title="Monitored networks"
                                       timeRange={timeRange}
                                       setTimeRange={setTimeRange}
                                       helpLink="https://go.nzyme.org/dot11-monitoring" />

                {networkCards()}
              </div>
            </div>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-12">
            <div className="fi-card">
              <div className="fi-card-body">
                <CardTitleWithControls
                    title="Connected clients"
                    titleNote={selected ? `${selected.ssid} only` : 'all monitored networks'}
                    slim={true}
                    hideTimeRange={true} />

                {selected && (
                  <p className="fi-text-muted">
                    Showing clients on <strong>{selected.ssid}</strong>.{' '}
                    <a href="#" onClick={selectNetwork(networkId)}>Show every monitored network</a>.
                  </p>
                )}

                {clientTable()}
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
          <h1>Monitored Network Clients</h1>
        </div>

        <div className="fi-col-3">
          {result && (
            <div className="fi-tm-side">
              <Stat label="Clients on monitored networks"
                    value={numeral(result.total_clients).format('0,0')}
                    size="lg" />
            </div>
          )}
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-12">
          <Alert kind="info">
            A network is matched by the SSID it advertises, not by its approved BSSID list, so a
            client that joined an access point impersonating a monitored SSID is counted here
            rather than left out. Those rows are marked as being on an unexpected BSSID.
          </Alert>
        </div>
      </div>

      {body()}
    </React.Fragment>
  )
}
