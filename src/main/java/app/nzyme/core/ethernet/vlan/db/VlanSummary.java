package app.nzyme.core.ethernet.vlan.db;

import com.google.auto.value.AutoValue;
import jakarta.annotation.Nullable;
import org.joda.time.DateTime;

/**
 * What was seen on one VLAN.
 *
 * A null VLAN is not an error and not an "other" bucket: it is traffic that
 * arrived untagged, which on a trunk mirror is usually the native VLAN. It is
 * reported as its own row rather than folded away.
 */
@AutoValue
public abstract class VlanSummary {

    @Nullable
    public abstract Integer vlanId();

    public abstract long sessionCount();
    public abstract long bytesTotal();
    public abstract long internalAddresses();
    public abstract long externalDestinations();
    public abstract DateTime firstSeen();
    public abstract DateTime lastSeen();

    public static VlanSummary create(Integer vlanId, long sessionCount, long bytesTotal, long internalAddresses, long externalDestinations, DateTime firstSeen, DateTime lastSeen) {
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
        return new AutoValue_VlanSummary.Builder();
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

        public abstract VlanSummary build();
    }

}
