package app.nzyme.core.rest.responses.ethernet.l4.trafficmap;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;

import jakarta.annotation.Nullable;

/** Total traffic to and from one country, across every site. */
@AutoValue
public abstract class TrafficMapCountryDetailsResponse {

    @JsonProperty("country_code")
    public abstract String countryCode();

    @JsonProperty("city")
    @Nullable
    public abstract String city();

    @JsonProperty("latitude")
    @Nullable
    public abstract Double latitude();

    @JsonProperty("longitude")
    @Nullable
    public abstract Double longitude();

    @JsonProperty("bytes")
    public abstract long bytes();

    /** Bytes that left the network for this country. */
    @JsonProperty("bytes_out")
    public abstract long bytesOut();

    /** Bytes that arrived from it. */
    @JsonProperty("bytes_in")
    public abstract long bytesIn();

    @JsonProperty("sessions")
    public abstract long sessions();

    public static TrafficMapCountryDetailsResponse create(String countryCode, String city, Double latitude, Double longitude, long bytes, long bytesOut, long bytesIn, long sessions) {
        return builder()
                .countryCode(countryCode)
                .city(city)
                .latitude(latitude)
                .longitude(longitude)
                .bytes(bytes)
                .bytesOut(bytesOut)
                .bytesIn(bytesIn)
                .sessions(sessions)
                .build();
    }

    public static Builder builder() {
        return new AutoValue_TrafficMapCountryDetailsResponse.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder countryCode(String countryCode);

        public abstract Builder city(String city);

        public abstract Builder latitude(Double latitude);

        public abstract Builder longitude(Double longitude);

        public abstract Builder bytes(long bytes);

        public abstract Builder bytesOut(long bytesOut);

        public abstract Builder bytesIn(long bytesIn);

        public abstract Builder sessions(long sessions);

        public abstract TrafficMapCountryDetailsResponse build();
    }

}
