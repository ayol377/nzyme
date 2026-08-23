package app.nzyme.core.rest.responses.publicdashboards;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;
import jakarta.annotation.Nullable;
import org.joda.time.DateTime;

import java.util.UUID;

/** Share metadata, for whoever manages the shares. */
@AutoValue
public abstract class PublicDashboardShareDetailsResponse {

    @JsonProperty("uuid")
    public abstract UUID uuid();

    @JsonProperty("share_token")
    public abstract String shareToken();

    @JsonProperty("dashboard_type")
    public abstract String dashboardType();

    @JsonProperty("title")
    public abstract String title();

    @JsonProperty("subtitle")
    @Nullable
    public abstract String subtitle();

    @JsonProperty("tap_count")
    @Nullable
    public abstract Integer tapCount();

    @JsonProperty("include_identities")
    public abstract boolean includeIdentities();

    @JsonProperty("enabled")
    public abstract boolean enabled();

    @JsonProperty("expires_at")
    @Nullable
    public abstract DateTime expiresAt();

    @JsonProperty("last_accessed_at")
    @Nullable
    public abstract DateTime lastAccessedAt();

    @JsonProperty("created_at")
    public abstract DateTime createdAt();

    public static PublicDashboardShareDetailsResponse create(UUID uuid, String shareToken, String dashboardType, String title, String subtitle, Integer tapCount, boolean includeIdentities, boolean enabled, DateTime expiresAt, DateTime lastAccessedAt, DateTime createdAt) {
        return builder()
                .uuid(uuid)
                .shareToken(shareToken)
                .dashboardType(dashboardType)
                .title(title)
                .subtitle(subtitle)
                .tapCount(tapCount)
                .includeIdentities(includeIdentities)
                .enabled(enabled)
                .expiresAt(expiresAt)
                .lastAccessedAt(lastAccessedAt)
                .createdAt(createdAt)
                .build();
    }

    public static Builder builder() {
        return new AutoValue_PublicDashboardShareDetailsResponse.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder uuid(UUID uuid);

        public abstract Builder shareToken(String shareToken);

        public abstract Builder dashboardType(String dashboardType);

        public abstract Builder title(String title);

        public abstract Builder subtitle(String subtitle);

        public abstract Builder tapCount(Integer tapCount);

        public abstract Builder includeIdentities(boolean includeIdentities);

        public abstract Builder enabled(boolean enabled);

        public abstract Builder expiresAt(DateTime expiresAt);

        public abstract Builder lastAccessedAt(DateTime lastAccessedAt);

        public abstract Builder createdAt(DateTime createdAt);

        public abstract PublicDashboardShareDetailsResponse build();
    }

}
