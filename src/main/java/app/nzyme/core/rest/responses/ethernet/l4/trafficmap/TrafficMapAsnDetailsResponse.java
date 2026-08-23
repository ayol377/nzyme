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

    /** Bytes that left the network for this network. */
    @JsonProperty("bytes_out")
    public abstract long bytesOut();

    /** Bytes that arrived from it. */
    @JsonProperty("bytes_in")
    public abstract long bytesIn();

    @JsonProperty("sessions")
    public abstract long sessions();

    public static TrafficMapAsnDetailsResponse create(Integer asnNumber, String asnName, String asnDomain, long bytes, long bytesOut, long bytesIn, long sessions) {
        return builder()
                .asnNumber(asnNumber)
                .asnName(asnName)
                .asnDomain(asnDomain)
                .bytes(bytes)
                .bytesOut(bytesOut)
                .bytesIn(bytesIn)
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

        public abstract Builder bytesOut(long bytesOut);

        public abstract Builder bytesIn(long bytesIn);

        public abstract Builder sessions(long sessions);

        public abstract TrafficMapAsnDetailsResponse build();
    }

}
