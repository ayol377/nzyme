package app.nzyme.core.rest.resources;

import app.nzyme.core.NzymeNode;
import app.nzyme.core.dot11.db.MonitoredNetworkClient;
import app.nzyme.core.dot11.db.MonitoredNetworkClientCount;
import app.nzyme.core.ethernet.l4.db.TrafficMapFlow;
import app.nzyme.core.ethernet.l4.db.TrafficMapSiteTotals;
import app.nzyme.core.publicdashboards.PublicDashboardType;
import app.nzyme.core.publicdashboards.db.PublicDashboardShare;
import app.nzyme.core.rest.responses.publicdashboards.PublicDashboardResponse;
import app.nzyme.core.util.TimeRange;
import com.google.common.collect.Lists;
import com.google.common.collect.Maps;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.inject.Inject;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.CacheControl;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.joda.time.DateTime;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/**
 * Unauthenticated, read-only dashboards.
 *
 * Deliberately carries no @RESTSecured annotation — RESTAuthenticationFilter
 * returns early for a resource that requests no permissions, so this is the
 * one place in the API a caller reaches without a session. The token in the
 * path is the entire credential, which is why everything here is narrow: the
 * share names its own tenant and taps, nothing is accepted from the caller
 * beyond the token, and no identifier that would let a viewer pivot into the
 * rest of the API is returned.
 */
@Path("/api/public/dashboards")
@Produces(MediaType.APPLICATION_JSON)
@Tag(name = "Public Dashboards", description = "A public dashboard share publishes a read-only board, for example "
        + "for a wall display, under an unguessable token. Anyone with the link can view the board without logging "
        + "in, so creating and managing shares requires organization administrator permissions and an interactive "
        + "session; API keys are rejected.")
public class PublicDashboardResource {

    /** Windows are fixed per board. A viewer has no controls, by design. */
    private static final int WIFI_WINDOW_MINUTES = 15;
    private static final int TRAFFIC_MAP_WINDOW_MINUTES = 1440;

    private static final int CLIENT_ROW_LIMIT = 60;
    private static final int FLOW_LIMIT = 250;

    @Inject
    private NzymeNode nzyme;

    @GET
    @Path("/{token}")
    @Operation(operationId = "findPublicDashboard", summary = "Get a public dashboard",
            description = "Returns the board that the share token points to. Requires no authentication: the token is "
                    + "the only credential. Disabled, expired, deleted and unknown tokens all return 404. Each board "
                    + "type covers a fixed window, 15 minutes for WIFI and 24 hours for TRAFFIC_MAP, and contains no "
                    + "identifiers that could be used against the rest of the API. WIFI boards list individual "
                    + "clients only if the share was created with include_identities. Responses are not cacheable.")
    @ApiResponse(responseCode = "200", description = "Dashboard found.",
            content = @Content(schema = @Schema(implementation = PublicDashboardResponse.class)))
    @ApiResponse(responseCode = "404", description = "Token unknown, or share disabled, expired or deleted.", content = @Content)
    public Response dashboard(@Parameter(description = "Share token from the dashboard link.") @PathParam("token") String token) {
        Optional<PublicDashboardShare> result = nzyme.getPublicDashboards().findByToken(token);

        if (result.isEmpty()) {
            // A revoked share and a token that never existed answer identically.
            return Response.status(Response.Status.NOT_FOUND).build();
        }

        PublicDashboardShare share = result.get();
        PublicDashboardType type = PublicDashboardType.fromString(share.dashboardType());

        if (type == null) {
            return Response.status(Response.Status.NOT_FOUND).build();
        }

        List<UUID> taps = nzyme.getPublicDashboards().tapsOf(share);

        Map<String, Object> data;
        switch (type) {
            case WIFI:
                data = wifiData(share, taps);
                break;
            case TRAFFIC_MAP:
                data = trafficMapData(taps);
                break;
            default:
                data = Maps.newHashMap();
        }

        nzyme.getPublicDashboards().recordAccess(share.id());

        CacheControl noCache = new CacheControl();
        noCache.setNoStore(true);
        noCache.setNoCache(true);

        return Response.ok(PublicDashboardResponse.create(
                        type.name(),
                        share.title(),
                        share.subtitle(),
                        share.includeIdentities(),
                        DateTime.now(),
                        data
                ))
                .cacheControl(noCache)
                .build();
    }

    private Map<String, Object> wifiData(PublicDashboardShare share, List<UUID> taps) {
        TimeRange timeRange = TimeRange.create(
                DateTime.now().minusMinutes(WIFI_WINDOW_MINUTES), DateTime.now(), false);

        List<Map<String, Object>> networks = Lists.newArrayList();
        long totalClients = 0;
        long totalUnexpected = 0;

        for (MonitoredNetworkClientCount network : nzyme.getDot11()
                .findMonitoredNetworkClientCounts(share.organizationId(), share.tenantId(), timeRange, taps)) {
            totalClients += network.clientCount();
            totalUnexpected += network.unexpectedClientCount();

            Map<String, Object> row = Maps.newLinkedHashMap();
            row.put("ssid", network.ssid());
            row.put("enabled", network.enabled());
            row.put("client_count", network.clientCount());
            row.put("unexpected_client_count", network.unexpectedClientCount());
            row.put("bssid_count", network.bssidCount());
            row.put("unexpected_bssid_count", network.unexpectedBssidCount());
            networks.add(row);
        }

        Map<String, Object> data = Maps.newLinkedHashMap();
        data.put("window_minutes", WIFI_WINDOW_MINUTES);
        data.put("networks", networks);
        data.put("total_clients", totalClients);
        data.put("total_unexpected_clients", totalUnexpected);

        /*
         * Client rows carry MAC addresses, so they ride along only when the
         * share was explicitly created to include identities. Without that the
         * board is counts only, which is what a screen on a wall usually wants
         * anyway.
         */
        List<Map<String, Object>> clients = Lists.newArrayList();
        if (share.includeIdentities()) {
            for (MonitoredNetworkClient client : nzyme.getDot11().findMonitoredNetworkClients(
                    share.organizationId(), share.tenantId(), timeRange, taps, CLIENT_ROW_LIMIT, 0)) {
                Map<String, Object> row = Maps.newLinkedHashMap();
                row.put("ssid", client.ssid());
                row.put("bssid", client.bssid());
                row.put("client_mac", client.clientMac());
                row.put("client_name", client.clientName());
                // Vendor is the only signal the board has for what kind of
                // device this is, so it rides along for that inference.
                row.put("client_oui", nzyme.getOuiService().lookup(client.clientMac()).orElse(null));
                row.put("client_hostname", client.clientHostname());
                row.put("client_ip_address", client.clientIpAddress());
                row.put("bssid_name", client.bssidName());
                row.put("expected_bssid", client.expectedBssid());
                row.put("signal_strength_average", client.signalStrengthAverage());
                row.put("last_seen", client.lastSeen());
                clients.add(row);
            }
        }
        data.put("clients", clients);

        return data;
    }

    private Map<String, Object> trafficMapData(List<UUID> taps) {
        TimeRange timeRange = TimeRange.create(
                DateTime.now().minusMinutes(TRAFFIC_MAP_WINDOW_MINUTES), DateTime.now(), false);

        List<TrafficMapFlow> flows = nzyme.getEthernet().trafficMap()
                .getFlows(timeRange, taps, FLOW_LIMIT);
        List<TrafficMapSiteTotals> siteTotals = nzyme.getEthernet().trafficMap()
                .getSiteTotals(timeRange, taps);

        Map<String, Map<String, Object>> countries = Maps.newLinkedHashMap();
        Map<Integer, Map<String, Object>> asns = Maps.newLinkedHashMap();

        long egressBytes = 0;
        long ingressBytes = 0;
        long externalSessions = 0;

        for (TrafficMapFlow flow : flows) {
            // Byte direction, not connection direction. See L4Resource.
            egressBytes += flow.bytesOut();
            ingressBytes += flow.bytesIn();
            externalSessions += flow.sessions();

            Map<String, Object> country = countries.get(flow.countryCode());
            if (country == null) {
                country = Maps.newLinkedHashMap();
                country.put("country_code", flow.countryCode());
                country.put("bytes", 0L);
                country.put("bytes_out", 0L);
                country.put("bytes_in", 0L);
                country.put("sessions", 0L);
                countries.put(flow.countryCode(), country);
            }
            country.put("bytes", (Long) country.get("bytes") + flow.bytes());
            country.put("bytes_out", (Long) country.get("bytes_out") + flow.bytesOut());
            country.put("bytes_in", (Long) country.get("bytes_in") + flow.bytesIn());
            country.put("sessions", (Long) country.get("sessions") + flow.sessions());

            if (flow.asnNumber() != null) {
                Map<String, Object> asn = asns.get(flow.asnNumber());
                if (asn == null) {
                    asn = Maps.newLinkedHashMap();
                    asn.put("asn_number", flow.asnNumber());
                    asn.put("asn_name", flow.asnName());
                    asn.put("bytes", 0L);
                    asn.put("bytes_out", 0L);
                    asn.put("bytes_in", 0L);
                    asn.put("sessions", 0L);
                    asns.put(flow.asnNumber(), asn);
                }
                asn.put("bytes", (Long) asn.get("bytes") + flow.bytes());
                asn.put("bytes_out", (Long) asn.get("bytes_out") + flow.bytesOut());
                asn.put("bytes_in", (Long) asn.get("bytes_in") + flow.bytesIn());
                asn.put("sessions", (Long) asn.get("sessions") + flow.sessions());
            }
        }

        long internalBytes = 0;
        long internalSessions = 0;
        List<Map<String, Object>> sites = Lists.newArrayList();
        for (TrafficMapSiteTotals site : siteTotals) {
            internalBytes += site.internalBytes();
            internalSessions += site.internalSessions();

            Map<String, Object> row = Maps.newLinkedHashMap();
            row.put("name", site.siteName());
            row.put("latitude", site.siteLatitude());
            row.put("longitude", site.siteLongitude());
            row.put("tap_count", site.tapCount());
            row.put("internal_bytes", site.internalBytes());
            sites.add(row);
        }

        List<Map<String, Object>> countryList = Lists.newArrayList(countries.values());
        countryList.sort((a, b) -> Long.compare((Long) b.get("bytes"), (Long) a.get("bytes")));

        List<Map<String, Object>> asnList = Lists.newArrayList(asns.values());
        asnList.sort((a, b) -> Long.compare((Long) b.get("bytes"), (Long) a.get("bytes")));

        Map<String, Object> data = Maps.newLinkedHashMap();
        data.put("window_minutes", TRAFFIC_MAP_WINDOW_MINUTES);
        data.put("countries", countryList);
        data.put("asns", asnList);
        data.put("sites", sites);
        data.put("egress_bytes", egressBytes);
        data.put("ingress_bytes", ingressBytes);
        data.put("internal_bytes", internalBytes);
        data.put("external_sessions", externalSessions);
        data.put("internal_sessions", internalSessions);
        data.put("country_count", countryList.size());

        return data;
    }

}
