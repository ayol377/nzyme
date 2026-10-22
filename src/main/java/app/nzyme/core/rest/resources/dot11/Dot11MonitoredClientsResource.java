package app.nzyme.core.rest.resources.dot11;

import app.nzyme.core.NzymeNode;
import app.nzyme.core.context.db.MacAddressContextEntry;
import app.nzyme.core.dot11.Dot11;
import app.nzyme.core.dot11.db.MonitoredNetworkClient;
import app.nzyme.core.dot11.db.MonitoredNetworkClientCount;
import app.nzyme.core.rest.TapDataHandlingResource;
import app.nzyme.core.rest.responses.dot11.Dot11MacAddressContextResponse;
import app.nzyme.core.rest.responses.dot11.Dot11MacAddressResponse;
import app.nzyme.core.rest.responses.dot11.monitoring.clients.MonitoredNetworkClientCountResponse;
import app.nzyme.core.rest.responses.dot11.monitoring.clients.MonitoredNetworkClientDetailsResponse;
import app.nzyme.core.rest.responses.dot11.monitoring.clients.MonitoredNetworkClientsResponse;
import app.nzyme.core.rest.authentication.AuthenticatedUser;
import app.nzyme.core.util.TimeRange;
import app.nzyme.core.util.Tools;
import app.nzyme.plugin.rest.security.PermissionLevel;
import app.nzyme.plugin.rest.security.RESTSecured;
import com.google.common.collect.Lists;
import io.swagger.v3.oas.annotations.ExternalDocumentation;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.annotation.Nullable;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.SecurityContext;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Connected clients, attributed to the monitored network they are on.
 *
 * Read-only, so it is not behind `dot11_monitoring_manage` the way the
 * monitored-network configuration endpoints are — a user who can see the
 * tenant's WiFi data can see who is connected to it.
 */
@Path("/api/dot11/monitoring/clients")
@Produces(MediaType.APPLICATION_JSON)
@RESTSecured(PermissionLevel.ANY)
@Tag(name = "Monitoring", description = "A monitored network describes the expected state of one of your own WiFi "
        + "networks so that Nzyme can alert on any deviation. This group also covers SSID monitoring, probe request "
        + "monitoring and the known clients of a monitored network.",
        externalDocs = @ExternalDocumentation(description = "Network monitoring in the Nzyme documentation",
                url = "https://go.nzyme.org/wifi-network-monitoring"))
public class Dot11MonitoredClientsResource extends TapDataHandlingResource {

    @Inject
    private NzymeNode nzyme;

    @GET
    @Operation(operationId = "findMonitoredNetworkClients", summary = "List clients of monitored networks",
            description = "Returns, for every monitored network, how many clients were connected in the time range and "
                    + "how many of them were connected to a BSSID that is not on the expected BSSID list of the "
                    + "network, with the same two counts for BSSIDs. Also returns a paginated list of the clients "
                    + "with their BSSID, expected BSSID flag, hostname, IP address, average signal strength and last "
                    + "seen time. The network_id parameter only filters the client list. The per-network totals always "
                    + "cover every monitored network.")
    @ApiResponse(responseCode = "200", description = "Clients found.",
            content = @Content(schema = @Schema(implementation = MonitoredNetworkClientsResponse.class)))
    @ApiResponse(responseCode = "404", description = "Organization or tenant not found, or not accessible by the calling user.", content = @Content)
    public Response clients(@Parameter(hidden = true) @Context SecurityContext sc,
                            @Parameter(description = "Organization UUID.") @QueryParam("organization_id") @NotNull UUID organizationId,
                            @Parameter(description = "Tenant UUID.") @QueryParam("tenant_id") @NotNull UUID tenantId,
                            @Parameter(description = "Time range selector. Accepts the same format as the web interface time range picker.") @QueryParam("time_range") @Valid String timeRangeParameter,
                            @Parameter(description = "Comma separated list of tap UUIDs to include. Omit for all taps the user can access.") @QueryParam("taps") String tapIds,
                            @Parameter(description = "Page size. Defaults to 50.") @QueryParam("limit") int limit,
                            @Parameter(description = "Page offset.") @QueryParam("offset") int offset,
                            @Parameter(description = "Monitored network UUID to limit the client list to.") @QueryParam("network_id") @Nullable UUID networkId) {
        if (!passedTenantDataAccessible(sc, organizationId, tenantId)) {
            return Response.status(Response.Status.NOT_FOUND).build();
        }

        AuthenticatedUser authenticatedUser = getAuthenticatedUser(sc);
        List<UUID> taps = parseAndValidateTapIds(authenticatedUser, nzyme, tapIds);
        TimeRange timeRange = parseTimeRangeQueryParameter(timeRangeParameter);

        Dot11 dot11 = nzyme.getDot11();

        List<MonitoredNetworkClientCountResponse> networks = Lists.newArrayList();
        long totalClients = 0;
        long totalUnexpectedClients = 0;
        for (MonitoredNetworkClientCount network : dot11
                .findMonitoredNetworkClientCounts(organizationId, tenantId, timeRange, taps)) {
            totalClients += network.clientCount();
            totalUnexpectedClients += network.unexpectedClientCount();

            networks.add(MonitoredNetworkClientCountResponse.create(
                    network.monitoredNetworkId(),
                    network.ssid(),
                    network.enabled(),
                    network.clientCount(),
                    network.unexpectedClientCount(),
                    network.bssidCount(),
                    network.unexpectedBssidCount()
            ));
        }

        long clientRowsTotal = dot11
                .countMonitoredNetworkClients(organizationId, tenantId, timeRange, taps);

        List<MonitoredNetworkClientDetailsResponse> clients = Lists.newArrayList();
        for (MonitoredNetworkClient client : dot11.findMonitoredNetworkClients(
                organizationId, tenantId, timeRange, taps, limit <= 0 ? 50 : limit, offset)) {
            // Filtering to one network is a view concern, so it is applied after
            // the totals above, which always describe every monitored network.
            if (networkId != null && !networkId.equals(client.monitoredNetworkId())) {
                continue;
            }

            clients.add(MonitoredNetworkClientDetailsResponse.create(
                    client.monitoredNetworkId(),
                    client.ssid(),
                    macAddressResponse(client.bssid(), organizationId, tenantId, false),
                    macAddressResponse(client.clientMac(), organizationId, tenantId, true),
                    client.expectedBssid(),
                    client.clientHostname(),
                    client.clientIpAddress(),
                    client.signalStrengthAverage(),
                    client.lastSeen()
            ));
        }

        return Response.ok(MonitoredNetworkClientsResponse.create(
                networks, totalClients, totalUnexpectedClients, clientRowsTotal, clients
        )).build();
    }

    private Dot11MacAddressResponse macAddressResponse(String mac,
                                                       UUID organizationId,
                                                       UUID tenantId,
                                                       boolean checkRandomized) {
        Optional<MacAddressContextEntry> context = nzyme.getContextService()
                .findMacAddressContext(mac, organizationId, tenantId);

        return Dot11MacAddressResponse.create(
                mac,
                nzyme.getOuiService().lookup(mac).orElse(null),
                checkRandomized ? Tools.macAddressIsRandomized(mac) : null,
                context.map(c -> Dot11MacAddressContextResponse.create(c.name(), c.description(), c.notes()))
                        .orElse(null)
        );
    }

}
