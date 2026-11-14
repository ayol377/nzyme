import RESTClient from '../util/RESTClient'

/**
 * Dashboard boards and the displays that show them.
 *
 * A board is read with a display key (nzd_...), never with the session: wall
 * screens have no session, and the board endpoint accepts nothing else.
 * Management is session-only and returns board and display metadata, never the
 * data a board shows. A display key is returned only when it is created or
 * rotated.
 */
function scope (organizationId, tenantId) {
  return `?organization_id=${organizationId}&tenant_id=${tenantId}`
}

class PublicDashboardService {
  fetchDashboard (token, displayKey, successCallback, errorCallback) {
    RESTClient.get(`/dashboards/${token}`, {}, function (response) {
      successCallback(response.data)
    }, errorCallback, { Authorization: 'Bearer ' + displayKey })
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

  findAllDisplays (organizationId, tenantId, successCallback) {
    RESTClient.get('/system/public-dashboards/displays', {
      organization_id: organizationId, tenant_id: tenantId
    }, function (response) {
      successCallback(response.data)
    })
  }

  /* Answers the display with its key, which is never returned again. */
  createDisplay (organizationId, tenantId, name, shares, successCallback, errorCallback) {
    RESTClient.post('/system/public-dashboards/displays', {
      organization_id: organizationId,
      tenant_id: tenantId,
      name: name,
      shares: shares
    }, function (response) {
      successCallback(response.data)
    }, errorCallback)
  }

  updateDisplay (uuid, organizationId, tenantId, name, shares, successCallback, errorCallback) {
    RESTClient.put(`/system/public-dashboards/displays/show/${uuid}${scope(organizationId, tenantId)}`, {
      name: name,
      shares: shares
    }, successCallback, errorCallback)
  }

  /* Answers the display with its new key. The old key stops working. */
  rotateDisplayKey (uuid, organizationId, tenantId, successCallback) {
    RESTClient.post(`/system/public-dashboards/displays/show/${uuid}/key${scope(organizationId, tenantId)}`, {},
      function (response) {
        successCallback(response.data)
      })
  }

  deleteDisplay (uuid, organizationId, tenantId, successCallback) {
    RESTClient.delete(
      `/system/public-dashboards/displays/show/${uuid}${scope(organizationId, tenantId)}`,
      successCallback)
  }
}

export default PublicDashboardService
