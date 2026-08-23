import RESTClient from '../../util/RESTClient'

class VlanService {
  findAll (organizationId, tenantId, timeRange, taps, setVlans) {
    const tapsList = Array.isArray(taps) ? taps.join(',') : (taps === '*' ? '*' : null)

    RESTClient.get('/ethernet/vlans', {
      organization_id: organizationId, tenant_id: tenantId, time_range: timeRange, taps: tapsList
    }, (response) => setVlans(response.data))
  }
}

export default VlanService
