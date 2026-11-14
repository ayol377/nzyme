package app.nzyme.core.publicdashboards.db;

import com.google.auto.value.AutoValue;
import jakarta.annotation.Nullable;
import org.joda.time.DateTime;

import java.util.UUID;

/**
 * One dashboard board a wall display can show.
 *
 * The token names the board in its URL. It is not a credential: viewing a board
 * also takes the key of a display the board is granted to (see DashboardDisplay).
 * A share is deliberately narrow: it names one tenant, one board, and one set of
 * taps, and it carries client identities only when someone explicitly enabled that.
 */
@AutoValue
public abstract class PublicDashboardShare {

    public abstract long id();
    public abstract UUID uuid();
    public abstract String shareToken();
    public abstract UUID organizationId();
    public abstract UUID tenantId();
    public abstract String dashboardType();
    public abstract String title();

    @Nullable
    public abstract String subtitle();

    /** CSV of tap UUIDs, or null for every tap of the tenant. */
    @Nullable
    public abstract String tapUuids();

    public abstract boolean includeIdentities();
    public abstract boolean enabled();

    @Nullable
    public abstract DateTime expiresAt();

    @Nullable
    public abstract DateTime lastAccessedAt();

    @Nullable
    public abstract UUID createdBy();

    public abstract DateTime createdAt();
    public abstract DateTime updatedAt();

    /** A share stops answering when it is disabled or its expiry has passed. */
    public boolean isLive() {
        return enabled() && (expiresAt() == null || expiresAt().isAfterNow());
    }

    public static PublicDashboardShare create(long id, UUID uuid, String shareToken, UUID organizationId, UUID tenantId, String dashboardType, String title, String subtitle, String tapUuids, boolean includeIdentities, boolean enabled, DateTime expiresAt, DateTime lastAccessedAt, UUID createdBy, DateTime createdAt, DateTime updatedAt) {
        return builder()
                .id(id)
                .uuid(uuid)
                .shareToken(shareToken)
                .organizationId(organizationId)
                .tenantId(tenantId)
                .dashboardType(dashboardType)
                .title(title)
                .subtitle(subtitle)
                .tapUuids(tapUuids)
                .includeIdentities(includeIdentities)
                .enabled(enabled)
                .expiresAt(expiresAt)
                .lastAccessedAt(lastAccessedAt)
                .createdBy(createdBy)
                .createdAt(createdAt)
                .updatedAt(updatedAt)
                .build();
    }

    public static Builder builder() {
        return new AutoValue_PublicDashboardShare.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder id(long id);

        public abstract Builder uuid(UUID uuid);

        public abstract Builder shareToken(String shareToken);

        public abstract Builder organizationId(UUID organizationId);

        public abstract Builder tenantId(UUID tenantId);

        public abstract Builder dashboardType(String dashboardType);

        public abstract Builder title(String title);

        public abstract Builder subtitle(String subtitle);

        public abstract Builder tapUuids(String tapUuids);

        public abstract Builder includeIdentities(boolean includeIdentities);

        public abstract Builder enabled(boolean enabled);

        public abstract Builder expiresAt(DateTime expiresAt);

        public abstract Builder lastAccessedAt(DateTime lastAccessedAt);

        public abstract Builder createdBy(UUID createdBy);

        public abstract Builder createdAt(DateTime createdAt);

        public abstract Builder updatedAt(DateTime updatedAt);

        public abstract PublicDashboardShare build();
    }

}
