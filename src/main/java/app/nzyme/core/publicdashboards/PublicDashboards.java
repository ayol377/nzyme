package app.nzyme.core.publicdashboards;

import app.nzyme.core.NzymeNode;
import app.nzyme.core.publicdashboards.db.DashboardDisplay;
import app.nzyme.core.publicdashboards.db.PublicDashboardShare;
import app.nzyme.core.security.authentication.ApiKeys;
import com.google.common.collect.Lists;
import com.google.common.io.BaseEncoding;
import org.joda.time.DateTime;

import java.security.SecureRandom;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Dashboard boards (shares) and the displays allowed to show them. */
public class PublicDashboards {

    /*
     * The token names a board in its URL. Viewing it also takes a display key,
     * but the token is still drawn from a CSPRNG so board URLs reveal nothing.
     * 32 bytes, base32 without padding, gives a 52-character token that survives
     * being read off a screen and typed back in.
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

    // ── Displays ──────────────────────────────────────────────────────────────

    /*
     * A display key opens the boards granted to its display and nothing else.
     * The prefix tells it apart from user API keys (nzk_), which the REST
     * authentication filter handles and which must never open a board, and
     * from session IDs. Only its SHA-256 is stored.
     */
    public static final String DISPLAY_KEY_PREFIX = "nzd_";

    public static String generateDisplayKey() {
        byte[] buffer = new byte[TOKEN_BYTES];
        RANDOM.nextBytes(buffer);
        return DISPLAY_KEY_PREFIX + BaseEncoding.base64Url().omitPadding().encode(buffer);
    }

    public static boolean isDisplayKey(String token) {
        return token != null && token.startsWith(DISPLAY_KEY_PREFIX) && token.length() > DISPLAY_KEY_PREFIX.length();
    }

    /** A display as created or re-keyed, with the only copy of its key there will ever be. */
    public record DisplayWithKey(DashboardDisplay display, String key) {}

    /** Creates a display granted the given shares, which must belong to the same tenant. */
    public DisplayWithKey createDisplay(UUID organizationId, UUID tenantId, String name, List<Long> shareIds,
                                        UUID createdBy) {
        String key = generateDisplayKey();

        DashboardDisplay display = nzyme.getDatabase().inTransaction(handle -> {
            DashboardDisplay created = handle.createQuery("INSERT INTO dashboard_displays(uuid, organization_id, " +
                            "tenant_id, name, key_hash, key_created_at, created_by, created_at, updated_at) " +
                            "VALUES(:uuid, :organization_id, :tenant_id, :name, :key_hash, NOW(), :created_by, " +
                            "NOW(), NOW()) RETURNING *")
                    .bind("uuid", UUID.randomUUID())
                    .bind("organization_id", organizationId)
                    .bind("tenant_id", tenantId)
                    .bind("name", name)
                    .bind("key_hash", ApiKeys.hash(key))
                    .bind("created_by", createdBy)
                    .mapTo(DashboardDisplay.class)
                    .one();

            insertGrants(handle, created.id(), shareIds);
            return created;
        });

        return new DisplayWithKey(display, key);
    }

    public List<DashboardDisplay> findAllDisplaysOfTenant(UUID organizationId, UUID tenantId) {
        return nzyme.getDatabase().withHandle(handle ->
                handle.createQuery("SELECT * FROM dashboard_displays " +
                                "WHERE organization_id = :organization_id AND tenant_id = :tenant_id " +
                                "ORDER BY name")
                        .bind("organization_id", organizationId)
                        .bind("tenant_id", tenantId)
                        .mapTo(DashboardDisplay.class)
                        .list()
        );
    }

    public Optional<DashboardDisplay> findDisplayOfTenant(UUID uuid, UUID organizationId, UUID tenantId) {
        return nzyme.getDatabase().withHandle(handle ->
                handle.createQuery("SELECT * FROM dashboard_displays WHERE uuid = :uuid " +
                                "AND organization_id = :organization_id AND tenant_id = :tenant_id")
                        .bind("uuid", uuid)
                        .bind("organization_id", organizationId)
                        .bind("tenant_id", tenantId)
                        .mapTo(DashboardDisplay.class)
                        .findOne()
        );
    }

    /** UUIDs of the shares granted to a display. */
    public List<UUID> sharesOfDisplay(long displayId) {
        return nzyme.getDatabase().withHandle(handle ->
                handle.createQuery("SELECT s.uuid FROM dashboard_display_shares g " +
                                "JOIN public_dashboard_shares s ON s.id = g.share_id " +
                                "WHERE g.display_id = :display_id ORDER BY s.title")
                        .bind("display_id", displayId)
                        .mapTo(UUID.class)
                        .list()
        );
    }

    /** Renames a display and replaces its grants. The shares must belong to the display's tenant. */
    public void updateDisplay(long displayId, String name, List<Long> shareIds) {
        nzyme.getDatabase().useTransaction(handle -> {
            handle.createUpdate("UPDATE dashboard_displays SET name = :name, updated_at = NOW() WHERE id = :id")
                    .bind("name", name)
                    .bind("id", displayId)
                    .execute();

            handle.createUpdate("DELETE FROM dashboard_display_shares WHERE display_id = :display_id")
                    .bind("display_id", displayId)
                    .execute();

            insertGrants(handle, displayId, shareIds);
        });
    }

    /** Replaces a display's key. The old key stops working immediately. Returns the new key. */
    public String rotateDisplayKey(long displayId) {
        String key = generateDisplayKey();

        nzyme.getDatabase().useHandle(handle ->
                handle.createUpdate("UPDATE dashboard_displays SET key_hash = :key_hash, key_created_at = NOW(), " +
                                "updated_at = NOW() WHERE id = :id")
                        .bind("key_hash", ApiKeys.hash(key))
                        .bind("id", displayId)
                        .execute()
        );

        return key;
    }

    public void deleteDisplay(long displayId) {
        nzyme.getDatabase().useHandle(handle ->
                handle.createUpdate("DELETE FROM dashboard_displays WHERE id = :id")
                        .bind("id", displayId)
                        .execute()
        );
    }

    public Optional<DashboardDisplay> findDisplayByKey(String key) {
        if (!isDisplayKey(key)) {
            return Optional.empty();
        }

        return nzyme.getDatabase().withHandle(handle ->
                handle.createQuery("SELECT * FROM dashboard_displays WHERE key_hash = :key_hash")
                        .bind("key_hash", ApiKeys.hash(key))
                        .mapTo(DashboardDisplay.class)
                        .findOne()
        );
    }

    /** Whether the display may show the share: granted, and of the same tenant. */
    public boolean displayMayView(DashboardDisplay display, PublicDashboardShare share) {
        if (!display.organizationId().equals(share.organizationId()) || !display.tenantId().equals(share.tenantId())) {
            return false;
        }

        return nzyme.getDatabase().withHandle(handle ->
                handle.createQuery("SELECT COUNT(*) FROM dashboard_display_shares " +
                                "WHERE display_id = :display_id AND share_id = :share_id")
                        .bind("display_id", display.id())
                        .bind("share_id", share.id())
                        .mapTo(Long.class)
                        .one()
        ) > 0;
    }

    public void recordDisplayUse(long displayId) {
        nzyme.getDatabase().useHandle(handle ->
                handle.createUpdate("UPDATE dashboard_displays SET last_used_at = NOW() WHERE id = :id")
                        .bind("id", displayId)
                        .execute()
        );
    }

    private static void insertGrants(org.jdbi.v3.core.Handle handle, long displayId, List<Long> shareIds) {
        for (Long shareId : shareIds) {
            handle.createUpdate("INSERT INTO dashboard_display_shares(display_id, share_id) " +
                            "VALUES(:display_id, :share_id) ON CONFLICT DO NOTHING")
                    .bind("display_id", displayId)
                    .bind("share_id", shareId)
                    .execute();
        }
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
