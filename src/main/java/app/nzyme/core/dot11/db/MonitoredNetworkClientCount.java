package app.nzyme.core.dot11.db;

import com.google.auto.value.AutoValue;

import java.util.UUID;

/**
 * Connected-client totals for one monitored network.
 *
 * A network is matched by the SSID it advertises, not by its approved BSSID
 * list, so an access point impersonating a monitored SSID is counted here
 * rather than quietly omitted. The unexpected counts are the part of the
 * total that came from a BSSID the network does not list.
 */
@AutoValue
public abstract class MonitoredNetworkClientCount {

    public abstract UUID monitoredNetworkId();
    public abstract String ssid();
    public abstract boolean enabled();
    public abstract long clientCount();
    public abstract long unexpectedClientCount();
    public abstract long bssidCount();
    public abstract long unexpectedBssidCount();

    public static MonitoredNetworkClientCount create(UUID monitoredNetworkId, String ssid, boolean enabled, long clientCount, long unexpectedClientCount, long bssidCount, long unexpectedBssidCount) {
        return builder()
                .monitoredNetworkId(monitoredNetworkId)
                .ssid(ssid)
                .enabled(enabled)
                .clientCount(clientCount)
                .unexpectedClientCount(unexpectedClientCount)
                .bssidCount(bssidCount)
                .unexpectedBssidCount(unexpectedBssidCount)
                .build();
    }

    public static Builder builder() {
        return new AutoValue_MonitoredNetworkClientCount.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder monitoredNetworkId(UUID monitoredNetworkId);

        public abstract Builder ssid(String ssid);

        public abstract Builder enabled(boolean enabled);

        public abstract Builder clientCount(long clientCount);

        public abstract Builder unexpectedClientCount(long unexpectedClientCount);

        public abstract Builder bssidCount(long bssidCount);

        public abstract Builder unexpectedBssidCount(long unexpectedBssidCount);

        public abstract MonitoredNetworkClientCount build();
    }

}
