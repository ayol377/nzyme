package app.nzyme.core.rest.responses.publicdashboards;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;
import jakarta.annotation.Nullable;
import org.joda.time.DateTime;

import java.util.Map;

/**
 * What an unauthenticated viewer receives.
 *
 * The board's own figures live in `data`, whose shape depends on `type`. No
 * organization, tenant or tap identifier is ever included: a viewer holding
 * the token learns what the board shows and nothing about where it came from.
 */
@AutoValue
public abstract class PublicDashboardResponse {

    @JsonProperty("type")
    public abstract String type();

    @JsonProperty("title")
    public abstract String title();

    @JsonProperty("subtitle")
    @Nullable
    public abstract String subtitle();

    @JsonProperty("includes_identities")
    public abstract boolean includesIdentities();

    @JsonProperty("generated_at")
    public abstract DateTime generatedAt();

    @JsonProperty("data")
    public abstract Map<String, Object> data();

    public static PublicDashboardResponse create(String type, String title, String subtitle, boolean includesIdentities, DateTime generatedAt, Map<String, Object> data) {
        return builder()
                .type(type)
                .title(title)
                .subtitle(subtitle)
                .includesIdentities(includesIdentities)
                .generatedAt(generatedAt)
                .data(data)
                .build();
    }

    public static Builder builder() {
        return new AutoValue_PublicDashboardResponse.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder type(String type);

        public abstract Builder title(String title);

        public abstract Builder subtitle(String subtitle);

        public abstract Builder includesIdentities(boolean includesIdentities);

        public abstract Builder generatedAt(DateTime generatedAt);

        public abstract Builder data(Map<String, Object> data);

        public abstract PublicDashboardResponse build();
    }

}
