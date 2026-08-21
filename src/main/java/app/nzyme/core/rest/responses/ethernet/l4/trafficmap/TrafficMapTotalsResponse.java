package app.nzyme.core.rest.responses.ethernet.l4.trafficmap;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;


/** Headline figures for the queried range. */
@AutoValue
public abstract class TrafficMapTotalsResponse {

    @JsonProperty("egress_bytes")
    public abstract long egressBytes();

    @JsonProperty("ingress_bytes")
    public abstract long ingressBytes();

    @JsonProperty("external_sessions")
    public abstract long externalSessions();

    @JsonProperty("internal_bytes")
    public abstract long internalBytes();

    @JsonProperty("internal_sessions")
    public abstract long internalSessions();

    @JsonProperty("country_count")
    public abstract long countryCount();

    @JsonProperty("site_count")
    public abstract long siteCount();

    public static TrafficMapTotalsResponse create(long egressBytes, long ingressBytes, long externalSessions, long internalBytes, long internalSessions, long countryCount, long siteCount) {
        return builder()
                .egressBytes(egressBytes)
                .ingressBytes(ingressBytes)
                .externalSessions(externalSessions)
                .internalBytes(internalBytes)
                .internalSessions(internalSessions)
                .countryCount(countryCount)
                .siteCount(siteCount)
                .build();
    }

    public static Builder builder() {
        return new AutoValue_TrafficMapTotalsResponse.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder egressBytes(long egressBytes);

        public abstract Builder ingressBytes(long ingressBytes);

        public abstract Builder externalSessions(long externalSessions);

        public abstract Builder internalBytes(long internalBytes);

        public abstract Builder internalSessions(long internalSessions);

        public abstract Builder countryCount(long countryCount);

        public abstract Builder siteCount(long siteCount);

        public abstract TrafficMapTotalsResponse build();
    }

}
