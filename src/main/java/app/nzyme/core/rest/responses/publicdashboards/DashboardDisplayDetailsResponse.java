package app.nzyme.core.rest.responses.publicdashboards;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;
import jakarta.annotation.Nullable;
import org.joda.time.DateTime;

import java.util.List;
import java.util.UUID;

@AutoValue
public abstract class DashboardDisplayDetailsResponse {

    @JsonProperty("uuid")
    public abstract UUID uuid();

    @JsonProperty("name")
    public abstract String name();

    /** UUIDs of the boards the display may show. */
    @JsonProperty("shares")
    public abstract List<UUID> shares();

    @JsonProperty("key_created_at")
    public abstract DateTime keyCreatedAt();

    @JsonProperty("last_used_at")
    @Nullable
    public abstract DateTime lastUsedAt();

    @JsonProperty("created_at")
    public abstract DateTime createdAt();

    public static DashboardDisplayDetailsResponse create(UUID uuid, String name, List<UUID> shares, DateTime keyCreatedAt, DateTime lastUsedAt, DateTime createdAt) {
        return builder()
                .uuid(uuid)
                .name(name)
                .shares(shares)
                .keyCreatedAt(keyCreatedAt)
                .lastUsedAt(lastUsedAt)
                .createdAt(createdAt)
                .build();
    }

    public static Builder builder() {
        return new AutoValue_DashboardDisplayDetailsResponse.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder uuid(UUID uuid);

        public abstract Builder name(String name);

        public abstract Builder shares(List<UUID> shares);

        public abstract Builder keyCreatedAt(DateTime keyCreatedAt);

        public abstract Builder lastUsedAt(DateTime lastUsedAt);

        public abstract Builder createdAt(DateTime createdAt);

        public abstract DashboardDisplayDetailsResponse build();
    }

}
