package app.nzyme.core.rest.requests;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public class CreateDashboardDisplayRequest {

    @JsonProperty("organization_id")
    @NotNull
    public String organizationId;

    @JsonProperty("tenant_id")
    @NotNull
    public String tenantId;

    @JsonProperty("name")
    @NotEmpty
    public String name;

    /** UUIDs of the boards the display may show. All must belong to the tenant. Empty grants nothing. */
    @JsonProperty("shares")
    public List<String> shares;

}
