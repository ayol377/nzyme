package app.nzyme.core.rest.responses.ethernet.l4.trafficmap;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;

import jakarta.annotation.Nullable;
import java.util.UUID;

/** A site, with the traffic that stayed inside it and the traffic that left. */
@AutoValue
public abstract class TrafficMapSiteDetailsResponse {

    @JsonProperty("id")
    @Nullable
    public abstract UUID id();

    @JsonProperty("name")
    public abstract String name();

    @JsonProperty("latitude")
    @Nullable
    public abstract Double latitude();

    @JsonProperty("longitude")
    @Nullable
    public abstract Double longitude();

    @JsonProperty("tap_count")
    public abstract long tapCount();

    @JsonProperty("internal_bytes")
    public abstract long internalBytes();

    @JsonProperty("internal_sessions")
    public abstract long internalSessions();

    @JsonProperty("egress_bytes")
    public abstract long egressBytes();

    @JsonProperty("ingress_bytes")
    public abstract long ingressBytes();

    @JsonProperty("external_sessions")
    public abstract long externalSessions();

    public static TrafficMapSiteDetailsResponse create(UUID id, String name, Double latitude, Double longitude, long tapCount, long internalBytes, long internalSessions, long egressBytes, long ingressBytes, long externalSessions) {
        return builder()
                .id(id)
                .name(name)
                .latitude(latitude)
                .longitude(longitude)
                .tapCount(tapCount)
                .internalBytes(internalBytes)
                .internalSessions(internalSessions)
                .egressBytes(egressBytes)
                .ingressBytes(ingressBytes)
                .externalSessions(externalSessions)
                .build();
    }

    public static Builder builder() {
        return new AutoValue_TrafficMapSiteDetailsResponse.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder id(UUID id);

        public abstract Builder name(String name);

        public abstract Builder latitude(Double latitude);

        public abstract Builder longitude(Double longitude);

        public abstract Builder tapCount(long tapCount);

        public abstract Builder internalBytes(long internalBytes);

        public abstract Builder internalSessions(long internalSessions);

        public abstract Builder egressBytes(long egressBytes);

        public abstract Builder ingressBytes(long ingressBytes);

        public abstract Builder externalSessions(long externalSessions);

        public abstract TrafficMapSiteDetailsResponse build();
    }

}
