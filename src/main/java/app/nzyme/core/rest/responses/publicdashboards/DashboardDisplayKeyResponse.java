package app.nzyme.core.rest.responses.publicdashboards;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;

/** A display with its key. Returned only when the key is created or rotated; it cannot be read back later. */
@AutoValue
public abstract class DashboardDisplayKeyResponse {

    @JsonProperty("display")
    public abstract DashboardDisplayDetailsResponse display();

    @JsonProperty("key")
    public abstract String key();

    public static DashboardDisplayKeyResponse create(DashboardDisplayDetailsResponse display, String key) {
        return builder().display(display).key(key).build();
    }

    public static Builder builder() {
        return new AutoValue_DashboardDisplayKeyResponse.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder display(DashboardDisplayDetailsResponse display);

        public abstract Builder key(String key);

        public abstract DashboardDisplayKeyResponse build();
    }

}
