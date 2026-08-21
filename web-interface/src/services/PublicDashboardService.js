import RESTClient from '../util/RESTClient'

/**
 * Public dashboards.
 *
 * The read call is intentionally unauthenticated: the token in the URL is
 * the credential. It is the one service in the app that must never send
 * session headers, so it goes out as a bare request.
 */
class PublicDashboardService {
  fetchPublicDashboard (token, successCallback, errorCallback) {
    RESTClient.get(`/public/dashboards/${token}`, {}, function (response) {
      successCallback(response.data)
    }, errorCallback)
  }

  /* Management — authenticated, and only ever returns share metadata. */
  findAllShares (successCallback) {
    RESTClient.get('/system/public-dashboards', {}, function (response) {
      successCallback(response.data)
    })
  }
}

export default PublicDashboardService
