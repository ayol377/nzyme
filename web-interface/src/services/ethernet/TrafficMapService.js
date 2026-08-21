import RESTClient from '../../util/RESTClient'

/**
 * Country-resolution traffic map.
 *
 * Flows are aggregated server-side to (site, country) pairs — `l4_sessions`
 * is far too large to send per-session — with private endpoints anchored to
 * the location of the tap that observed them.
 */
class TrafficMapService {
  getTrafficMap (organizationId, tenantId, timeRange, taps, setTrafficMap) {
    const tapsList = Array.isArray(taps) ? taps.join(',') : (taps === '*' ? '*' : null)

    RESTClient.get('/ethernet/l4/trafficmap', {
      organization_id: organizationId, tenant_id: tenantId, time_range: timeRange, taps: tapsList
    }, (response) => setTrafficMap(response.data))
  }
}

export default TrafficMapService
