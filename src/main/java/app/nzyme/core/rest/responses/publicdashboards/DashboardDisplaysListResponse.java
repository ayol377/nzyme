package app.nzyme.core.rest.responses.publicdashboards;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;

import java.util.List;

@AutoValue
public abstract class DashboardDisplaysListResponse {

    @JsonProperty("total")
    public abstract long total();

    @JsonProperty("displays")
    public abstract List<DashboardDisplayDetailsResponse> displays();

    public static DashboardDisplaysListResponse create(long total, List<DashboardDisplayDetailsResponse> displays) {
        return builder().total(total).displays(displays).build();
    }

    public static Builder builder() {
        return new AutoValue_DashboardDisplaysListResponse.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder total(long total);

        public abstract Builder displays(List<DashboardDisplayDetailsResponse> displays);

        public abstract DashboardDisplaysListResponse build();
    }

}
