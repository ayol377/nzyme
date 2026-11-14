package app.nzyme.core.publicdashboards.db;

import com.google.auto.value.AutoValue;
import jakarta.annotation.Nullable;
import org.joda.time.DateTime;

import java.util.UUID;

/**
 * The identity a wall screen shows dashboard boards with.
 *
 * A display is not a user: it cannot log in, holds no permissions and has no session. Its key is accepted only by
 * the board view endpoint, and only for boards of its own tenant that were granted to it, so a leaked key exposes
 * those boards and nothing else.
 */
@AutoValue
public abstract class DashboardDisplay {

    public abstract long id();
    public abstract UUID uuid();
    public abstract UUID organizationId();
    public abstract UUID tenantId();
    public abstract String name();

    /** SHA-256 of the key. The key itself is never stored. */
    public abstract String keyHash();

    public abstract DateTime keyCreatedAt();

    @Nullable
    public abstract DateTime lastUsedAt();

    @Nullable
    public abstract UUID createdBy();

    public abstract DateTime createdAt();
    public abstract DateTime updatedAt();

    public static DashboardDisplay create(long id, UUID uuid, UUID organizationId, UUID tenantId, String name, String keyHash, DateTime keyCreatedAt, DateTime lastUsedAt, UUID createdBy, DateTime createdAt, DateTime updatedAt) {
        return builder()
                .id(id)
                .uuid(uuid)
                .organizationId(organizationId)
                .tenantId(tenantId)
                .name(name)
                .keyHash(keyHash)
                .keyCreatedAt(keyCreatedAt)
                .lastUsedAt(lastUsedAt)
                .createdBy(createdBy)
                .createdAt(createdAt)
                .updatedAt(updatedAt)
                .build();
    }

    public static Builder builder() {
        return new AutoValue_DashboardDisplay.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder id(long id);

        public abstract Builder uuid(UUID uuid);

        public abstract Builder organizationId(UUID organizationId);

        public abstract Builder tenantId(UUID tenantId);

        public abstract Builder name(String name);

        public abstract Builder keyHash(String keyHash);

        public abstract Builder keyCreatedAt(DateTime keyCreatedAt);

        public abstract Builder lastUsedAt(DateTime lastUsedAt);

        public abstract Builder createdBy(UUID createdBy);

        public abstract Builder createdAt(DateTime createdAt);

        public abstract Builder updatedAt(DateTime updatedAt);

        public abstract DashboardDisplay build();
    }

}
