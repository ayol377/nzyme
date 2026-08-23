package app.nzyme.core.rest.responses.ethernet.vlan;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;

import java.util.List;

@AutoValue
public abstract class VlanListResponse {

    @JsonProperty("total")
    public abstract long total();

    /** True when at least one session in range carried a tag. */
    @JsonProperty("tagged_traffic_seen")
    public abstract boolean taggedTrafficSeen();

    @JsonProperty("bytes_total")
    public abstract long bytesTotal();

    @JsonProperty("vlans")
    public abstract List<VlanDetailsResponse> vlans();

    public static VlanListResponse create(long total, boolean taggedTrafficSeen, long bytesTotal, List<VlanDetailsResponse> vlans) {
        return builder()
                .total(total)
                .taggedTrafficSeen(taggedTrafficSeen)
                .bytesTotal(bytesTotal)
                .vlans(vlans)
                .build();
    }

    public static Builder builder() {
        return new AutoValue_VlanListResponse.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder total(long total);

        public abstract Builder taggedTrafficSeen(boolean taggedTrafficSeen);

        public abstract Builder bytesTotal(long bytesTotal);

        public abstract Builder vlans(List<VlanDetailsResponse> vlans);

        public abstract VlanListResponse build();
    }

}
