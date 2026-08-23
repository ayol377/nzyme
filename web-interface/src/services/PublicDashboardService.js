import RESTClient from '../util/RESTClient'

/**
 * Public dashboards.
 *
 * The read call is deliberately unauthenticated: the token in the URL is the
 * credential. Management is authenticated and only ever returns share
 * metadata, never the data a board shows.
 */
function scope (organizationId, tenantId) {
  return `?organization_id=${organizationId}&tenant_id=${tenantId}`
}

class PublicDashboardService {
  fetchPublicDashboard (token, successCallback, errorCallback) {
    RESTClient.get(`/public/dashboards/${token}`, {}, function (response) {
      successCallback(response.data)
    }, errorCallback)
  }

  findAllShares (organizationId, tenantId, successCallback) {
    RESTClient.get('/system/public-dashboards', {
      organization_id: organizationId, tenant_id: tenantId
    }, function (response) {
      successCallback(response.data)
    })
  }

  createShare (organizationId, tenantId, dashboardType, title, subtitle, taps,
    includeIdentities, expiresInDays, successCallback, errorCallback) {
    RESTClient.post('/system/public-dashboards', {
      organization_id: organizationId,
      tenant_id: tenantId,
      dashboard_type: dashboardType,
      title: title,
      subtitle: subtitle,
      taps: taps,
      include_identities: includeIdentities,
      expires_in_days: expiresInDays
    }, successCallback, errorCallback)
  }

  /* RESTClient.put and .delete take no query parameters, and the tenant scope
     has to reach the server on every call, so it goes in the URI. */
  setShareEnabled (uuid, organizationId, tenantId, enabled, successCallback) {
    RESTClient.put(
      `/system/public-dashboards/show/${uuid}/enabled/${enabled}${scope(organizationId, tenantId)}`,
      {}, successCallback)
  }

  deleteShare (uuid, organizationId, tenantId, successCallback) {
    RESTClient.delete(
      `/system/public-dashboards/show/${uuid}${scope(organizationId, tenantId)}`,
      successCallback)
  }
}

export default PublicDashboardService
