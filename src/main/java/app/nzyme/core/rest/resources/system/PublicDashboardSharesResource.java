package app.nzyme.core.rest.resources.system;

import app.nzyme.core.NzymeNode;
import app.nzyme.core.publicdashboards.PublicDashboardType;
import app.nzyme.core.publicdashboards.db.PublicDashboardShare;
import app.nzyme.core.rest.authentication.SessionOnly;
import app.nzyme.core.rest.TapDataHandlingResource;
import app.nzyme.core.rest.requests.CreatePublicDashboardShareRequest;
import app.nzyme.core.rest.responses.publicdashboards.PublicDashboardShareDetailsResponse;
import app.nzyme.core.rest.responses.publicdashboards.PublicDashboardSharesListResponse;
import app.nzyme.plugin.rest.security.PermissionLevel;
import app.nzyme.plugin.rest.security.RESTSecured;
import com.google.common.collect.Lists;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.parameters.RequestBody;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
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
 * actually reach. A share token is a credential, so like the other credential
 * endpoints this rejects API keys: a leaked key must not be able to mint or
 * read public links.
 */
@Path("/api/system/public-dashboards")
@Produces(MediaType.APPLICATION_JSON)
@RESTSecured(PermissionLevel.ORGADMINISTRATOR)
@SessionOnly
@Tag(name = "Public Dashboards", description = "A public dashboard share publishes a read-only board, for example "
        + "for a wall display, under an unguessable token. Anyone with the link can view the board without logging "
        + "in, so creating and managing shares requires organization administrator permissions and an interactive "
        + "session; API keys are rejected.")
public class PublicDashboardSharesResource extends TapDataHandlingResource {

    @Inject
    private NzymeNode nzyme;

    @GET
    @Operation(operationId = "findPublicDashboardShares", summary = "List public dashboard shares",
            description = "Returns all shares of the tenant, newest first, including disabled and expired ones. Requires "
                    + "organization administrator permissions and an interactive session; API keys are rejected.")
    @ApiResponse(responseCode = "200", description = "Shares found.",
            content = @Content(schema = @Schema(implementation = PublicDashboardSharesListResponse.class)))
    @ApiResponse(responseCode = "404", description = "Organization or tenant not found, or not accessible by the calling user.", content = @Content)
    public Response findAll(@Parameter(hidden = true) @Context SecurityContext sc,
                            @Parameter(description = "Organization UUID.") @QueryParam("organization_id") @NotNull UUID organizationId,
                            @Parameter(description = "Tenant UUID.") @QueryParam("tenant_id") @NotNull UUID tenantId) {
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
    @Operation(operationId = "createPublicDashboardShare", summary = "Create a public dashboard share",
            description = "Creates a share of a dashboard type, OVERVIEW, WIFI or TRAFFIC_MAP, and returns it including "
                    + "its token. A share can be limited to taps, which must all be accessible by the calling user. "
                    + "Client identities such as MAC addresses only appear on the board if include_identities is set. "
                    + "A share without an expiry stays valid until it is disabled or deleted. Requires organization "
                    + "administrator permissions and an interactive session; API keys are rejected.")
    @ApiResponse(responseCode = "201", description = "Share created.",
            content = @Content(schema = @Schema(implementation = PublicDashboardShareDetailsResponse.class)))
    @ApiResponse(responseCode = "400", description = "Invalid organization or tenant UUID, or unknown dashboard type.", content = @Content)
    @ApiResponse(responseCode = "404", description = "Organization or tenant not found, or not accessible by the calling user.", content = @Content)
    public Response create(@Parameter(hidden = true) @Context SecurityContext sc,
                           @RequestBody(description = "Organization, tenant, dashboard type, title, subtitle, optional taps, whether to include client identities, and optional expiry in days.", required = true, content = @Content(mediaType = "application/json"))
                           @Valid CreatePublicDashboardShareRequest req) {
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
    @Operation(operationId = "setPublicDashboardShareEnabled", summary = "Enable or disable a public dashboard share",
            description = "The token of a disabled share answers exactly like a token that never existed. Requires "
                    + "organization administrator permissions and an interactive session; API keys are rejected.")
    @ApiResponse(responseCode = "200", description = "Share updated.", content = @Content)
    @ApiResponse(responseCode = "404", description = "Organization or tenant not accessible by the calling user, or share not found.", content = @Content)
    public Response setEnabled(@Parameter(hidden = true) @Context SecurityContext sc,
                               @Parameter(description = "Share UUID.") @PathParam("uuid") UUID uuid,
                               @Parameter(description = "true to enable the share, false to disable it.") @PathParam("enabled") boolean enabled,
                               @Parameter(description = "Organization UUID.") @QueryParam("organization_id") @NotNull UUID organizationId,
                               @Parameter(description = "Tenant UUID.") @QueryParam("tenant_id") @NotNull UUID tenantId) {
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
    @Operation(operationId = "deletePublicDashboardShare", summary = "Delete a public dashboard share",
            description = "Deletes the share. Its token stops working immediately. Requires organization administrator "
                    + "permissions and an interactive session; API keys are rejected.")
    @ApiResponse(responseCode = "200", description = "Share deleted.", content = @Content)
    @ApiResponse(responseCode = "404", description = "Organization or tenant not accessible by the calling user, or share not found.", content = @Content)
    public Response delete(@Parameter(hidden = true) @Context SecurityContext sc,
                           @Parameter(description = "Share UUID.") @PathParam("uuid") UUID uuid,
                           @Parameter(description = "Organization UUID.") @QueryParam("organization_id") @NotNull UUID organizationId,
                           @Parameter(description = "Tenant UUID.") @QueryParam("tenant_id") @NotNull UUID tenantId) {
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
