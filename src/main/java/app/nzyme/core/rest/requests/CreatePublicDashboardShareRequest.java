package app.nzyme.core.rest.requests;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public class CreatePublicDashboardShareRequest {

    @JsonProperty("organization_id")
    @NotNull
    public String organizationId;

    @JsonProperty("tenant_id")
    @NotNull
    public String tenantId;

    /** OVERVIEW, WIFI or TRAFFIC_MAP. */
    @JsonProperty("dashboard_type")
    @NotEmpty
    public String dashboardType;

    @JsonProperty("title")
    @NotEmpty
    public String title;

    @JsonProperty("subtitle")
    public String subtitle;

    /** Empty or absent means every tap of the tenant. */
    @JsonProperty("taps")
    public List<String> taps;

    /** Whether the board may carry MAC addresses and client identities. */
    @JsonProperty("include_identities")
    public boolean includeIdentities;

    /** Days until the link stops answering. Absent or <= 0 means no expiry. */
    @JsonProperty("expires_in_days")
    public Integer expiresInDays;

}
