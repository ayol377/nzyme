package app.nzyme.core.ethernet.l4.db;

import com.google.auto.value.AutoValue;
import jakarta.annotation.Nullable;

import java.util.UUID;

/**
 * One aggregated flow on the traffic map: everything that passed between a
 * site and a country during the queried range, collapsed to a single row.
 *
 * The site is where the internal endpoint physically is. A private address
 * has no geolocation of its own, so it takes the coordinates of the tap that
 * observed it — or of that tap's location, when one is configured.
 *
 * The country side comes from the geo columns written at ingest, which hold
 * country centroids. This is country resolution by construction.
 */
@AutoValue
public abstract class TrafficMapFlow {

    @Nullable
    public abstract UUID siteId();

    public abstract String siteName();

    @Nullable
    public abstract Double siteLatitude();

    @Nullable
    public abstract Double siteLongitude();

    /** EGRESS when the internal endpoint initiated outward, INGRESS inward. */
    public abstract String direction();

    public abstract String countryCode();

    /** City the GeoIP lookup resolved, when it had one. */
    @Nullable
    public abstract String city();

    @Nullable
    public abstract Double latitude();

    @Nullable
    public abstract Double longitude();

    @Nullable
    public abstract Integer asnNumber();

    @Nullable
    public abstract String asnName();

    @Nullable
    public abstract String asnDomain();

    public abstract long bytes();

    /** Bytes that actually left the network on this flow. */
    public abstract long bytesOut();

    /** Bytes that actually arrived. */
    public abstract long bytesIn();

    public abstract long sessions();

    public static TrafficMapFlow create(UUID siteId, String siteName, Double siteLatitude, Double siteLongitude, String direction, String countryCode, String city, Double latitude, Double longitude, Integer asnNumber, String asnName, String asnDomain, long bytes, long bytesOut, long bytesIn, long sessions) {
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
        return new AutoValue_TrafficMapFlow.Builder();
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

        public abstract TrafficMapFlow build();
    }

}
