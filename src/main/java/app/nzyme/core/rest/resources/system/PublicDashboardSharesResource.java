package app.nzyme.core.rest.resources.system;

import app.nzyme.core.NzymeNode;
import app.nzyme.core.publicdashboards.PublicDashboardType;
import app.nzyme.core.publicdashboards.db.PublicDashboardShare;
import app.nzyme.core.rest.TapDataHandlingResource;
import app.nzyme.core.rest.requests.CreatePublicDashboardShareRequest;
import app.nzyme.core.rest.responses.publicdashboards.PublicDashboardShareDetailsResponse;
import app.nzyme.core.rest.responses.publicdashboards.PublicDashboardSharesListResponse;
import app.nzyme.plugin.rest.security.PermissionLevel;
import app.nzyme.plugin.rest.security.RESTSecured;
import com.google.common.collect.Lists;
import jakarta.inject.Inject;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.SecurityContext;
import org.joda.time.DateTime;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Management of public dashboard shares.
 *
 * Creating a share hands out an unauthenticated view of tenant data, so this
 * is ORGADMIN and above, and every call is scoped to a tenant the caller can
 * actually reach.
 */
@Path("/api/system/public-dashboards")
@Produces(MediaType.APPLICATION_JSON)
@RESTSecured(PermissionLevel.ORGADMINISTRATOR)
public class PublicDashboardSharesResource extends TapDataHandlingResource {

    @Inject
    private NzymeNode nzyme;

    @GET
    public Response findAll(@Context SecurityContext sc,
                            @QueryParam("organization_id") @NotNull UUID organizationId,
                            @QueryParam("tenant_id") @NotNull UUID tenantId) {
        if (!passedTenantDataAccessible(sc, organizationId, tenantId)) {
            return Response.status(Response.Status.NOT_FOUND).build();
        }

        List<PublicDashboardShareDetailsResponse> shares = Lists.newArrayList();
        for (PublicDashboardShare share : nzyme.getPublicDashboards()
                .findAllOfTenant(organizationId, tenantId)) {
            shares.add(toResponse(share));
        }

        return Response.ok(PublicDashboardSharesListResponse.create(shares.size(), shares)).build();
    }

    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    public Response create(@Context SecurityContext sc, @Valid CreatePublicDashboardShareRequest req) {
        UUID organizationId;
        UUID tenantId;
        try {
            organizationId = UUID.fromString(req.organizationId);
            tenantId = UUID.fromString(req.tenantId);
        } catch (IllegalArgumentException e) {
            return Response.status(Response.Status.BAD_REQUEST).build();
        }

        if (!passedTenantDataAccessible(sc, organizationId, tenantId)) {
            return Response.status(Response.Status.NOT_FOUND).build();
        }

        PublicDashboardType type = PublicDashboardType.fromString(req.dashboardType);
        if (type == null) {
            return Response.status(Response.Status.BAD_REQUEST).build();
        }

        // Taps are validated against the caller, so a share can never be created
        // over a tap the person creating it cannot see themselves.
        List<UUID> taps = Lists.newArrayList();
        if (req.taps != null && !req.taps.isEmpty()) {
            taps = parseAndValidateTapIds(
                    getAuthenticatedUser(sc), nzyme, String.join(",", req.taps));
        }

        DateTime expiresAt = (req.expiresInDays != null && req.expiresInDays > 0)
                ? DateTime.now().plusDays(req.expiresInDays)
                : null;

        PublicDashboardShare share = nzyme.getPublicDashboards().create(
                organizationId,
                tenantId,
                type,
                req.title,
                req.subtitle,
                taps,
                req.includeIdentities,
                expiresAt,
                getAuthenticatedUser(sc).getUserId()
        );

        return Response.status(Response.Status.CREATED).entity(toResponse(share)).build();
    }

    @PUT
    @Path("/show/{uuid}/enabled/{enabled}")
    public Response setEnabled(@Context SecurityContext sc,
                               @PathParam("uuid") UUID uuid,
                               @PathParam("enabled") boolean enabled,
                               @QueryParam("organization_id") @NotNull UUID organizationId,
                               @QueryParam("tenant_id") @NotNull UUID tenantId) {
        if (!passedTenantDataAccessible(sc, organizationId, tenantId)) {
            return Response.status(Response.Status.NOT_FOUND).build();
        }

        Optional<PublicDashboardShare> share = nzyme.getPublicDashboards()
                .findOfTenant(uuid, organizationId, tenantId);

        if (share.isEmpty()) {
            return Response.status(Response.Status.NOT_FOUND).build();
        }

        nzyme.getPublicDashboards().setEnabled(uuid, organizationId, tenantId, enabled);

        return Response.ok().build();
    }

    @DELETE
    @Path("/show/{uuid}")
    public Response delete(@Context SecurityContext sc,
                           @PathParam("uuid") UUID uuid,
                           @QueryParam("organization_id") @NotNull UUID organizationId,
                           @QueryParam("tenant_id") @NotNull UUID tenantId) {
        if (!passedTenantDataAccessible(sc, organizationId, tenantId)) {
            return Response.status(Response.Status.NOT_FOUND).build();
        }

        Optional<PublicDashboardShare> share = nzyme.getPublicDashboards()
                .findOfTenant(uuid, organizationId, tenantId);

        if (share.isEmpty()) {
            return Response.status(Response.Status.NOT_FOUND).build();
        }

        nzyme.getPublicDashboards().delete(uuid, organizationId, tenantId);

        return Response.ok().build();
    }

    private PublicDashboardShareDetailsResponse toResponse(PublicDashboardShare share) {
        Integer tapCount = (share.tapUuids() == null || share.tapUuids().trim().isEmpty())
                ? null
                : share.tapUuids().split(",").length;

        return PublicDashboardShareDetailsResponse.create(
                share.uuid(),
                share.shareToken(),
                share.dashboardType(),
                share.title(),
                share.subtitle(),
                tapCount,
                share.includeIdentities(),
                share.enabled(),
                share.expiresAt(),
                share.lastAccessedAt(),
                share.createdAt()
        );
    }

}
