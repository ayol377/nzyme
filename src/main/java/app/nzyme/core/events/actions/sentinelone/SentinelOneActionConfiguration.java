package app.nzyme.core.events.actions.sentinelone;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;

import java.net.URI;
import java.util.Optional;

@AutoValue
public abstract class SentinelOneActionConfiguration {

    /** Data Lake host, for example https://xdr.ap1.sentinelone.net. Normalized, no trailing slash. */
    @JsonProperty("ingest_url")
    public abstract String ingestUrl();

    /**
     * Log Access write key, stored base64-wrapped and encrypted with the cluster key. It can only write logs, but
     * anything holding it can inject events into the Data Lake that detection rules will act on.
     */
    @JsonProperty("write_key")
    public abstract String writeKey();

    @JsonCreator
    public static SentinelOneActionConfiguration create(@JsonProperty("ingest_url") String ingestUrl,
                                                        @JsonProperty("write_key") String writeKey) {
        return builder()
                .ingestUrl(ingestUrl)
                .writeKey(writeKey)
                .build();
    }

    /**
     * Returns the host URL to store, or empty if it is not an HTTPS SentinelOne host. The write key travels with
     * every request, so it must never be sent anywhere but SentinelOne, and never in the clear.
     */
    public static Optional<String> normalizeIngestUrl(String url) {
        if (url == null) {
            return Optional.empty();
        }

        URI uri;
        try {
            uri = URI.create(url.trim());
        } catch (IllegalArgumentException e) {
            return Optional.empty();
        }

        String host = uri.getHost();
        boolean pathEmpty = uri.getPath() == null || uri.getPath().isEmpty() || uri.getPath().equals("/");
        if (!"https".equalsIgnoreCase(uri.getScheme()) || host == null || !host.endsWith(".sentinelone.net")
                || uri.getUserInfo() != null || uri.getQuery() != null || uri.getFragment() != null || !pathEmpty) {
            return Optional.empty();
        }

        return Optional.of("https://" + host.toLowerCase() + (uri.getPort() == -1 ? "" : ":" + uri.getPort()));
    }

    public static Builder builder() {
        return new AutoValue_SentinelOneActionConfiguration.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder ingestUrl(String ingestUrl);

        public abstract Builder writeKey(String writeKey);

        public abstract SentinelOneActionConfiguration build();
    }

}
