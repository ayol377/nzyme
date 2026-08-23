import RESTClient from '../util/RESTClient'

/**
 * Connected clients attributed to the monitored network they are on.
 *
 * The per-network totals always describe every monitored network of the
 * tenant; `networkId` narrows only the client rows, so selecting a network
 * never changes the numbers above the table.
 */
class Dot11MonitoredClientsService {
  findClients (organizationId, tenantId, timeRange, taps, limit, offset, networkId, setResult) {
    const tapsList = Array.isArray(taps) ? taps.join(',') : (taps === '*' ? '*' : null)

    RESTClient.get('/dot11/monitoring/clients', {
      organization_id: organizationId,
      tenant_id: tenantId,
      time_range: timeRange,
      taps: tapsList,
      limit: limit,
      offset: offset,
      network_id: networkId
    }, (response) => setResult(response.data))
  }
}

export default Dot11MonitoredClientsService
