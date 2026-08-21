package app.nzyme.core.ethernet.l4.db;

import com.google.auto.value.AutoValue;
import jakarta.annotation.Nullable;

import java.util.UUID;

/**
 * Per-site totals for traffic that never left the site — private address to
 * private address. It has no country and no arc on the map, so it is
 * reported as a figure against the site itself.
 */
@AutoValue
public abstract class TrafficMapSiteTotals {

    @Nullable
    public abstract UUID siteId();

    public abstract String siteName();

    @Nullable
    public abstract Double siteLatitude();

    @Nullable
    public abstract Double siteLongitude();

    public abstract long tapCount();

    public abstract long internalBytes();

    public abstract long internalSessions();

    public static TrafficMapSiteTotals create(UUID siteId, String siteName, Double siteLatitude, Double siteLongitude, long tapCount, long internalBytes, long internalSessions) {
        return builder()
                .siteId(siteId)
                .siteName(siteName)
                .siteLatitude(siteLatitude)
                .siteLongitude(siteLongitude)
                .tapCount(tapCount)
                .internalBytes(internalBytes)
                .internalSessions(internalSessions)
                .build();
    }

    public static Builder builder() {
        return new AutoValue_TrafficMapSiteTotals.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder siteId(UUID siteId);

        public abstract Builder siteName(String siteName);

        public abstract Builder siteLatitude(Double siteLatitude);

        public abstract Builder siteLongitude(Double siteLongitude);

        public abstract Builder tapCount(long tapCount);

        public abstract Builder internalBytes(long internalBytes);

        public abstract Builder internalSessions(long internalSessions);

        public abstract TrafficMapSiteTotals build();
    }

}
