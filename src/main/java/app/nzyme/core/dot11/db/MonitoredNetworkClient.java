package app.nzyme.core.dot11.db;

import com.google.auto.value.AutoValue;
import jakarta.annotation.Nullable;
import org.joda.time.DateTime;

import java.util.UUID;

/** One client seen connected to a BSSID advertising a monitored SSID. */
@AutoValue
public abstract class MonitoredNetworkClient {

    public abstract UUID monitoredNetworkId();
    public abstract String ssid();
    public abstract String bssid();
    public abstract String clientMac();

    /** False when the BSSID is not on the monitored network's approved list. */
    public abstract boolean expectedBssid();

    @Nullable
    public abstract Float signalStrengthAverage();

    public abstract DateTime lastSeen();

    public static MonitoredNetworkClient create(UUID monitoredNetworkId, String ssid, String bssid, String clientMac, boolean expectedBssid, Float signalStrengthAverage, DateTime lastSeen) {
        return builder()
                .monitoredNetworkId(monitoredNetworkId)
                .ssid(ssid)
                .bssid(bssid)
                .clientMac(clientMac)
                .expectedBssid(expectedBssid)
                .signalStrengthAverage(signalStrengthAverage)
                .lastSeen(lastSeen)
                .build();
    }

    public static Builder builder() {
        return new AutoValue_MonitoredNetworkClient.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder monitoredNetworkId(UUID monitoredNetworkId);

        public abstract Builder ssid(String ssid);

        public abstract Builder bssid(String bssid);

        public abstract Builder clientMac(String clientMac);

        public abstract Builder expectedBssid(boolean expectedBssid);

        public abstract Builder signalStrengthAverage(Float signalStrengthAverage);

        public abstract Builder lastSeen(DateTime lastSeen);

        public abstract MonitoredNetworkClient build();
    }

}
