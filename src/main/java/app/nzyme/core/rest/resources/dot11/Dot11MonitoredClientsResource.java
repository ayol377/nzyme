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
public class Dot11MonitoredClientsResource extends TapDataHandlingResource {

    @Inject
    private NzymeNode nzyme;

    @GET
    public Response clients(@Context SecurityContext sc,
                            @QueryParam("organization_id") @NotNull UUID organizationId,
                            @QueryParam("tenant_id") @NotNull UUID tenantId,
                            @QueryParam("time_range") @Valid String timeRangeParameter,
                            @QueryParam("taps") String tapIds,
                            @QueryParam("limit") int limit,
                            @QueryParam("offset") int offset,
                            @QueryParam("network_id") @Nullable UUID networkId) {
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
