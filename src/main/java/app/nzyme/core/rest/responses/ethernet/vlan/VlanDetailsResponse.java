package app.nzyme.core.rest.responses.ethernet.vlan;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;
import jakarta.annotation.Nullable;
import org.joda.time.DateTime;

/** What was seen on one VLAN. A null id is traffic that arrived untagged. */
@AutoValue
public abstract class VlanDetailsResponse {

    @JsonProperty("vlan_id")
    @Nullable
    public abstract Integer vlanId();

    @JsonProperty("session_count")
    public abstract long sessionCount();

    @JsonProperty("bytes_total")
    public abstract long bytesTotal();

    @JsonProperty("internal_addresses")
    public abstract long internalAddresses();

    @JsonProperty("external_destinations")
    public abstract long externalDestinations();

    @JsonProperty("first_seen")
    public abstract DateTime firstSeen();

    @JsonProperty("last_seen")
    public abstract DateTime lastSeen();

    public static VlanDetailsResponse create(Integer vlanId, long sessionCount, long bytesTotal, long internalAddresses, long externalDestinations, DateTime firstSeen, DateTime lastSeen) {
        return builder()
                .vlanId(vlanId)
                .sessionCount(sessionCount)
                .bytesTotal(bytesTotal)
                .internalAddresses(internalAddresses)
                .externalDestinations(externalDestinations)
                .firstSeen(firstSeen)
                .lastSeen(lastSeen)
                .build();
    }

    public static Builder builder() {
        return new AutoValue_VlanDetailsResponse.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder vlanId(Integer vlanId);

        public abstract Builder sessionCount(long sessionCount);

        public abstract Builder bytesTotal(long bytesTotal);

        public abstract Builder internalAddresses(long internalAddresses);

        public abstract Builder externalDestinations(long externalDestinations);

        public abstract Builder firstSeen(DateTime firstSeen);

        public abstract Builder lastSeen(DateTime lastSeen);

        public abstract VlanDetailsResponse build();
    }

}
