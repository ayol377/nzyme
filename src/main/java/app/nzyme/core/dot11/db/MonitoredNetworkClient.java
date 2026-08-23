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

    /** Operator-assigned label for the client, from MAC context. */
    @Nullable
    public abstract String clientName();

    /** Hostname the system already learned for this MAC, without anyone typing it. */
    @Nullable
    public abstract String clientHostname();

    /** Address the wired side last saw this MAC using. */
    @Nullable
    public abstract String clientIpAddress();

    /** Operator-assigned label for the access point. */
    @Nullable
    public abstract String bssidName();

    @Nullable
    public abstract Float signalStrengthAverage();

    public abstract DateTime lastSeen();

    public static MonitoredNetworkClient create(UUID monitoredNetworkId, String ssid, String bssid, String clientMac, boolean expectedBssid, String clientName, String clientHostname, String clientIpAddress, String bssidName, Float signalStrengthAverage, DateTime lastSeen) {
        return builder()
                .monitoredNetworkId(monitoredNetworkId)
                .ssid(ssid)
                .bssid(bssid)
                .clientMac(clientMac)
                .expectedBssid(expectedBssid)
                .clientName(clientName)
                .clientHostname(clientHostname)
                .clientIpAddress(clientIpAddress)
                .bssidName(bssidName)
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

        public abstract Builder clientName(String clientName);

        public abstract Builder clientHostname(String clientHostname);

        public abstract Builder clientIpAddress(String clientIpAddress);

        public abstract Builder bssidName(String bssidName);

        public abstract Builder signalStrengthAverage(Float signalStrengthAverage);

        public abstract Builder lastSeen(DateTime lastSeen);

        public abstract MonitoredNetworkClient build();
    }

}
