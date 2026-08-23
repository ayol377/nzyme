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
public class VlanResource extends TapDataHandlingResource {

    @Inject
    private NzymeNode nzyme;

    @GET
    public Response vlans(@Context SecurityContext sc,
                          @QueryParam("organization_id") UUID organizationId,
                          @QueryParam("tenant_id") UUID tenantId,
                          @QueryParam("time_range") @Valid String timeRangeParameter,
                          @QueryParam("taps") String tapIds) {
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
