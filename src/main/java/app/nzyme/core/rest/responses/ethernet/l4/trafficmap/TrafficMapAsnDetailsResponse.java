package app.nzyme.core.rest.responses.ethernet.l4.trafficmap;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;

import jakarta.annotation.Nullable;

/** Total traffic to and from one autonomous system. */
@AutoValue
public abstract class TrafficMapAsnDetailsResponse {

    @JsonProperty("asn_number")
    @Nullable
    public abstract Integer asnNumber();

    @JsonProperty("asn_name")
    @Nullable
    public abstract String asnName();

    @JsonProperty("asn_domain")
    @Nullable
    public abstract String asnDomain();

    @JsonProperty("bytes")
    public abstract long bytes();

    @JsonProperty("sessions")
    public abstract long sessions();

    public static TrafficMapAsnDetailsResponse create(Integer asnNumber, String asnName, String asnDomain, long bytes, long sessions) {
        return builder()
                .asnNumber(asnNumber)
                .asnName(asnName)
                .asnDomain(asnDomain)
                .bytes(bytes)
                .sessions(sessions)
                .build();
    }

    public static Builder builder() {
        return new AutoValue_TrafficMapAsnDetailsResponse.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder asnNumber(Integer asnNumber);

        public abstract Builder asnName(String asnName);

        public abstract Builder asnDomain(String asnDomain);

        public abstract Builder bytes(long bytes);

        public abstract Builder sessions(long sessions);

        public abstract TrafficMapAsnDetailsResponse build();
    }

}
