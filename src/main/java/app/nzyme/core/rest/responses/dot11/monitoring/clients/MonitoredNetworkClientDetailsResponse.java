package app.nzyme.core.rest.responses.dot11.monitoring.clients;

import app.nzyme.core.rest.responses.dot11.Dot11MacAddressResponse;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;
import jakarta.annotation.Nullable;
import org.joda.time.DateTime;

import java.util.UUID;

/** One client, and the access point and monitored network it is on. */
@AutoValue
public abstract class MonitoredNetworkClientDetailsResponse {

    @JsonProperty("monitored_network_id")
    public abstract UUID monitoredNetworkId();

    @JsonProperty("ssid")
    public abstract String ssid();

    @JsonProperty("bssid")
    public abstract Dot11MacAddressResponse bssid();

    @JsonProperty("client")
    public abstract Dot11MacAddressResponse client();

    @JsonProperty("expected_bssid")
    public abstract boolean expectedBssid();

    /** Hostname the wired side learned for this MAC, when it knows one. */
    @JsonProperty("client_hostname")
    @Nullable
    public abstract String clientHostname();

    @JsonProperty("client_ip_address")
    @Nullable
    public abstract String clientIpAddress();

    @JsonProperty("signal_strength_average")
    @Nullable
    public abstract Float signalStrengthAverage();

    @JsonProperty("last_seen")
    public abstract DateTime lastSeen();

    public static MonitoredNetworkClientDetailsResponse create(UUID monitoredNetworkId, String ssid, Dot11MacAddressResponse bssid, Dot11MacAddressResponse client, boolean expectedBssid, String clientHostname, String clientIpAddress, Float signalStrengthAverage, DateTime lastSeen) {
        return builder()
                .monitoredNetworkId(monitoredNetworkId)
                .ssid(ssid)
                .bssid(bssid)
                .client(client)
                .expectedBssid(expectedBssid)
                .clientHostname(clientHostname)
                .clientIpAddress(clientIpAddress)
                .signalStrengthAverage(signalStrengthAverage)
                .lastSeen(lastSeen)
                .build();
    }

    public static Builder builder() {
        return new AutoValue_MonitoredNetworkClientDetailsResponse.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder monitoredNetworkId(UUID monitoredNetworkId);

        public abstract Builder ssid(String ssid);

        public abstract Builder bssid(Dot11MacAddressResponse bssid);

        public abstract Builder client(Dot11MacAddressResponse client);

        public abstract Builder expectedBssid(boolean expectedBssid);

        public abstract Builder clientHostname(String clientHostname);

        public abstract Builder clientIpAddress(String clientIpAddress);

        public abstract Builder signalStrengthAverage(Float signalStrengthAverage);

        public abstract Builder lastSeen(DateTime lastSeen);

        public abstract MonitoredNetworkClientDetailsResponse build();
    }

}
