package app.nzyme.core.rest.resources.ethernet;

import app.nzyme.core.NzymeNode;
import app.nzyme.core.ethernet.vlan.db.VlanSummary;
import app.nzyme.core.rest.TapDataHandlingResource;
import app.nzyme.core.rest.responses.ethernet.vlan.VlanDetailsResponse;
import app.nzyme.core.rest.responses.ethernet.vlan.VlanListResponse;
import app.nzyme.core.util.TimeRange;
import app.nzyme.plugin.rest.security.PermissionLevel;
import app.nzyme.plugin.rest.security.RESTSecured;
import com.google.common.collect.Lists;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.QueryParam;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.SecurityContext;

import java.util.List;
import java.util.UUID;

@Path("/api/ethernet/vlans")
@Produces(MediaType.APPLICATION_JSON)
@RESTSecured(PermissionLevel.ANY)
@Tag(name = "VLANs", description = "802.1Q VLAN tags that taps recorded on Ethernet traffic. L4 sessions and ARP "
        + "packets carry the VLAN they were seen on, so traffic can be broken down by VLAN.")
public class VlanResource extends TapDataHandlingResource {

    @Inject
    private NzymeNode nzyme;

    @GET
    @Operation(operationId = "findVlans", summary = "List observed VLANs",
            description = "Returns one entry per VLAN ID seen on L4 sessions in the time range, with the session "
                    + "count, total bytes, number of distinct internal source addresses, number of distinct external "
                    + "destinations, and the first and last time it was seen. Untagged traffic is reported as an "
                    + "entry without a VLAN ID. The response also states whether any tagged traffic was seen at all.")
    @ApiResponse(responseCode = "200", description = "VLANs found.",
            content = @Content(schema = @Schema(implementation = VlanListResponse.class)))
    @ApiResponse(responseCode = "404", description = "Organization or tenant not found, or not accessible by the calling user.", content = @Content)
    public Response vlans(@Parameter(hidden = true) @Context SecurityContext sc,
                          @Parameter(description = "Organization UUID.") @QueryParam("organization_id") UUID organizationId,
                          @Parameter(description = "Tenant UUID.") @QueryParam("tenant_id") UUID tenantId,
                          @Parameter(description = "Time range selector. Accepts the same format as the web interface time range picker.") @QueryParam("time_range") @Valid String timeRangeParameter,
                          @Parameter(description = "Comma separated list of tap UUIDs to include. Omit for all taps the user can access.") @QueryParam("taps") String tapIds) {
        if (!passedTenantDataAccessible(sc, organizationId, tenantId)) {
            return Response.status(Response.Status.NOT_FOUND).build();
        }

        List<UUID> taps = parseAndValidateTapIds(getAuthenticatedUser(sc), nzyme, tapIds);
        TimeRange timeRange = parseTimeRangeQueryParameter(timeRangeParameter);

        List<VlanDetailsResponse> vlans = Lists.newArrayList();
        boolean taggedTrafficSeen = false;
        long bytesTotal = 0;

        for (VlanSummary vlan : nzyme.getEthernet().vlans().getSummaries(timeRange, taps)) {
            if (vlan.vlanId() != null) {
                taggedTrafficSeen = true;
            }
            bytesTotal += vlan.bytesTotal();

            vlans.add(VlanDetailsResponse.create(
                    vlan.vlanId(),
                    vlan.sessionCount(),
                    vlan.bytesTotal(),
                    vlan.internalAddresses(),
                    vlan.externalDestinations(),
                    vlan.firstSeen(),
                    vlan.lastSeen()
            ));
        }

        return Response.ok(VlanListResponse.create(
                vlans.size(), taggedTrafficSeen, bytesTotal, vlans
        )).build();
    }

}
