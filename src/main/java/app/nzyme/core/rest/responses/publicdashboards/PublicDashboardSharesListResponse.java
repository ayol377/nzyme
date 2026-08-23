package app.nzyme.core.rest.responses.publicdashboards;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;

import java.util.List;

@AutoValue
public abstract class PublicDashboardSharesListResponse {

    @JsonProperty("total")
    public abstract long total();

    @JsonProperty("shares")
    public abstract List<PublicDashboardShareDetailsResponse> shares();

    public static PublicDashboardSharesListResponse create(long total, List<PublicDashboardShareDetailsResponse> shares) {
        return builder().total(total).shares(shares).build();
    }

    public static Builder builder() {
        return new AutoValue_PublicDashboardSharesListResponse.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder total(long total);

        public abstract Builder shares(List<PublicDashboardShareDetailsResponse> shares);

        public abstract PublicDashboardSharesListResponse build();
    }

}
