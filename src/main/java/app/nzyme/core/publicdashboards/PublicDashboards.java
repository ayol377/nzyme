package app.nzyme.core.publicdashboards;

import app.nzyme.core.NzymeNode;
import app.nzyme.core.publicdashboards.db.PublicDashboardShare;
import com.google.common.collect.Lists;
import com.google.common.io.BaseEncoding;
import org.joda.time.DateTime;

import java.security.SecureRandom;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Creation, lookup and revocation of public dashboard shares. */
public class PublicDashboards {

    /*
     * The token is the whole credential, so it is drawn from a CSPRNG and long
     * enough that guessing is not a strategy. 32 bytes, base32 without padding,
     * gives a 52-character token that survives being read off a screen and
     * typed back in.
     */
    private static final int TOKEN_BYTES = 32;
    private static final SecureRandom RANDOM = new SecureRandom();

    private final NzymeNode nzyme;

    public PublicDashboards(NzymeNode nzyme) {
        this.nzyme = nzyme;
    }

    public static String generateToken() {
        byte[] buffer = new byte[TOKEN_BYTES];
        RANDOM.nextBytes(buffer);
        return BaseEncoding.base32().omitPadding().encode(buffer).toLowerCase();
    }

    public PublicDashboardShare create(UUID organizationId,
                                       UUID tenantId,
                                       PublicDashboardType type,
                                       String title,
                                       String subtitle,
                                       List<UUID> taps,
                                       boolean includeIdentities,
                                       DateTime expiresAt,
                                       UUID createdBy) {
        String tapUuids = (taps == null || taps.isEmpty())
                ? null
                : String.join(",", taps.stream().map(UUID::toString).toList());

        return nzyme.getDatabase().withHandle(handle ->
                handle.createQuery("INSERT INTO public_dashboard_shares(uuid, share_token, " +
                                "organization_id, tenant_id, dashboard_type, title, subtitle, " +
                                "tap_uuids, include_identities, enabled, expires_at, created_by, " +
                                "created_at, updated_at) VALUES(:uuid, :share_token, " +
                                ":organization_id, :tenant_id, :dashboard_type, :title, :subtitle, " +
                                ":tap_uuids, :include_identities, true, :expires_at, :created_by, " +
                                "NOW(), NOW()) RETURNING *")
                        .bind("uuid", UUID.randomUUID())
                        .bind("share_token", generateToken())
                        .bind("organization_id", organizationId)
                        .bind("tenant_id", tenantId)
                        .bind("dashboard_type", type.name())
                        .bind("title", title)
                        .bind("subtitle", subtitle)
                        .bind("tap_uuids", tapUuids)
                        .bind("include_identities", includeIdentities)
                        .bind("expires_at", expiresAt)
                        .bind("created_by", createdBy)
                        .mapTo(PublicDashboardShare.class)
                        .one()
        );
    }

    /**
     * Looks a share up by its token.
     *
     * Returns empty for a share that is disabled or expired as well as for one
     * that never existed, so a revoked link is indistinguishable from a wrong
     * one to whoever is holding it.
     */
    public Optional<PublicDashboardShare> findByToken(String token) {
        if (token == null || token.trim().isEmpty()) {
            return Optional.empty();
        }

        Optional<PublicDashboardShare> share = nzyme.getDatabase().withHandle(handle ->
                handle.createQuery("SELECT * FROM public_dashboard_shares WHERE share_token = :token")
                        .bind("token", token)
                        .mapTo(PublicDashboardShare.class)
                        .findOne()
        );

        if (share.isEmpty() || !share.get().isLive()) {
            return Optional.empty();
        }

        return share;
    }

    public void recordAccess(long id) {
        nzyme.getDatabase().useHandle(handle ->
                handle.createUpdate("UPDATE public_dashboard_shares SET last_accessed_at = NOW() " +
                                "WHERE id = :id")
                        .bind("id", id)
                        .execute()
        );
    }

    public List<PublicDashboardShare> findAllOfTenant(UUID organizationId, UUID tenantId) {
        return nzyme.getDatabase().withHandle(handle ->
                handle.createQuery("SELECT * FROM public_dashboard_shares " +
                                "WHERE organization_id = :organization_id AND tenant_id = :tenant_id " +
                                "ORDER BY created_at DESC")
                        .bind("organization_id", organizationId)
                        .bind("tenant_id", tenantId)
                        .mapTo(PublicDashboardShare.class)
                        .list()
        );
    }

    public Optional<PublicDashboardShare> findOfTenant(UUID uuid, UUID organizationId, UUID tenantId) {
        return nzyme.getDatabase().withHandle(handle ->
                handle.createQuery("SELECT * FROM public_dashboard_shares WHERE uuid = :uuid " +
                                "AND organization_id = :organization_id AND tenant_id = :tenant_id")
                        .bind("uuid", uuid)
                        .bind("organization_id", organizationId)
                        .bind("tenant_id", tenantId)
                        .mapTo(PublicDashboardShare.class)
                        .findOne()
        );
    }

    public void setEnabled(UUID uuid, UUID organizationId, UUID tenantId, boolean enabled) {
        nzyme.getDatabase().useHandle(handle ->
                handle.createUpdate("UPDATE public_dashboard_shares SET enabled = :enabled, " +
                                "updated_at = NOW() WHERE uuid = :uuid " +
                                "AND organization_id = :organization_id AND tenant_id = :tenant_id")
                        .bind("enabled", enabled)
                        .bind("uuid", uuid)
                        .bind("organization_id", organizationId)
                        .bind("tenant_id", tenantId)
                        .execute()
        );
    }

    public void delete(UUID uuid, UUID organizationId, UUID tenantId) {
        nzyme.getDatabase().useHandle(handle ->
                handle.createUpdate("DELETE FROM public_dashboard_shares WHERE uuid = :uuid " +
                                "AND organization_id = :organization_id AND tenant_id = :tenant_id")
                        .bind("uuid", uuid)
                        .bind("organization_id", organizationId)
                        .bind("tenant_id", tenantId)
                        .execute()
        );
    }

    /** Taps the share is scoped to, or every tap of its tenant when unscoped. */
    public List<UUID> tapsOf(PublicDashboardShare share) {
        if (share.tapUuids() == null || share.tapUuids().trim().isEmpty()) {
            List<UUID> taps = Lists.newArrayList();
            nzyme.getTapManager().findAllTapsOfTenant(share.organizationId(), share.tenantId())
                    .forEach(tap -> taps.add(tap.uuid()));
            return taps;
        }

        List<UUID> taps = Lists.newArrayList();
        for (String part : share.tapUuids().split(",")) {
            try {
                taps.add(UUID.fromString(part.trim()));
            } catch (IllegalArgumentException e) {
                // A malformed entry narrows the share rather than widening it. Skip it.
            }
        }

        return taps.isEmpty() ? Collections.emptyList() : taps;
    }

}
