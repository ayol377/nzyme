package app.nzyme.core.events.actions.sentinelone;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;

import java.util.Optional;
import java.util.regex.Pattern;

@AutoValue
public abstract class SentinelOneUamActionConfiguration {

    private static final Pattern SCOPE = Pattern.compile("^\\d+(:\\d+(:\\d+)?)?$");

    /** Ingestion gateway of the console's region, for example https://ingest.ap1.sentinelone.net. */
    @JsonProperty("ingest_url")
    public abstract String ingestUrl();

    /**
     * Console API token, ideally a service user's, stored base64-wrapped and encrypted with the cluster key. Unlike
     * a Data Lake write key it can do whatever its user's role allows, so the role should be as narrow as possible.
     */
    @JsonProperty("api_token")
    public abstract String apiToken();

    /** Where alerts land: an account ID, optionally with a site ID and a group ID, separated by colons. */
    @JsonProperty("scope")
    public abstract String scope();

    @JsonCreator
    public static SentinelOneUamActionConfiguration create(@JsonProperty("ingest_url") String ingestUrl,
                                                           @JsonProperty("api_token") String apiToken,
                                                           @JsonProperty("scope") String scope) {
        return builder()
                .ingestUrl(ingestUrl)
                .apiToken(apiToken)
                .scope(scope)
                .build();
    }

    /** Returns the S1-Scope header value, or empty if it is not accountId[:siteId[:groupId]]. */
    public static Optional<String> normalizeScope(String scope) {
        if (scope == null) {
            return Optional.empty();
        }

        String trimmed = scope.trim();
        return SCOPE.matcher(trimmed).matches() ? Optional.of(trimmed) : Optional.empty();
    }

    public static Builder builder() {
        return new AutoValue_SentinelOneUamActionConfiguration.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder ingestUrl(String ingestUrl);

        public abstract Builder apiToken(String apiToken);

        public abstract Builder scope(String scope);

        public abstract SentinelOneUamActionConfiguration build();
    }

}
