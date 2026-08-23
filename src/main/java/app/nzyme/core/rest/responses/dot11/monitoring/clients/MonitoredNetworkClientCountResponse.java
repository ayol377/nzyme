package app.nzyme.core.rest.responses.dot11.monitoring.clients;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;

import java.util.UUID;

/** Connected-client totals for one monitored network. */
@AutoValue
public abstract class MonitoredNetworkClientCountResponse {

    @JsonProperty("monitored_network_id")
    public abstract UUID monitoredNetworkId();

    @JsonProperty("ssid")
    public abstract String ssid();

    @JsonProperty("enabled")
    public abstract boolean enabled();

    @JsonProperty("client_count")
    public abstract long clientCount();

    @JsonProperty("unexpected_client_count")
    public abstract long unexpectedClientCount();

    @JsonProperty("bssid_count")
    public abstract long bssidCount();

    @JsonProperty("unexpected_bssid_count")
    public abstract long unexpectedBssidCount();

    public static MonitoredNetworkClientCountResponse create(UUID monitoredNetworkId, String ssid, boolean enabled, long clientCount, long unexpectedClientCount, long bssidCount, long unexpectedBssidCount) {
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
        return new AutoValue_MonitoredNetworkClientCountResponse.Builder();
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

        public abstract MonitoredNetworkClientCountResponse build();
    }

}
