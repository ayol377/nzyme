package app.nzyme.core.rest.responses.ethernet.l4.trafficmap;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;

import jakarta.annotation.Nullable;
import java.util.UUID;

/** One aggregated flow between a site and a country. */
@AutoValue
public abstract class TrafficMapFlowDetailsResponse {

    @JsonProperty("site_id")
    @Nullable
    public abstract UUID siteId();

    @JsonProperty("site_name")
    public abstract String siteName();

    @JsonProperty("site_latitude")
    @Nullable
    public abstract Double siteLatitude();

    @JsonProperty("site_longitude")
    @Nullable
    public abstract Double siteLongitude();

    @JsonProperty("direction")
    public abstract String direction();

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

    @JsonProperty("bytes_out")
    public abstract long bytesOut();

    @JsonProperty("bytes_in")
    public abstract long bytesIn();

    @JsonProperty("sessions")
    public abstract long sessions();

    public static TrafficMapFlowDetailsResponse create(UUID siteId, String siteName, Double siteLatitude, Double siteLongitude, String direction, String countryCode, String city, Double latitude, Double longitude, Integer asnNumber, String asnName, String asnDomain, long bytes, long bytesOut, long bytesIn, long sessions) {
        return builder()
                .siteId(siteId)
                .siteName(siteName)
                .siteLatitude(siteLatitude)
                .siteLongitude(siteLongitude)
                .direction(direction)
                .countryCode(countryCode)
                .city(city)
                .latitude(latitude)
                .longitude(longitude)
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
        return new AutoValue_TrafficMapFlowDetailsResponse.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder siteId(UUID siteId);

        public abstract Builder siteName(String siteName);

        public abstract Builder siteLatitude(Double siteLatitude);

        public abstract Builder siteLongitude(Double siteLongitude);

        public abstract Builder direction(String direction);

        public abstract Builder countryCode(String countryCode);

        public abstract Builder city(String city);

        public abstract Builder latitude(Double latitude);

        public abstract Builder longitude(Double longitude);

        public abstract Builder asnNumber(Integer asnNumber);

        public abstract Builder asnName(String asnName);

        public abstract Builder asnDomain(String asnDomain);

        public abstract Builder bytes(long bytes);

        public abstract Builder bytesOut(long bytesOut);

        public abstract Builder bytesIn(long bytesIn);

        public abstract Builder sessions(long sessions);

        public abstract TrafficMapFlowDetailsResponse build();
    }

}
