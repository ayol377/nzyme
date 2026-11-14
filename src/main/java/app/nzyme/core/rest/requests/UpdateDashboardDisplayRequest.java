package app.nzyme.core.rest.requests;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public class UpdateDashboardDisplayRequest {

    @JsonProperty("name")
    @NotEmpty
    public String name;

    /** UUIDs of the boards the display may show, replacing its current grants. All must belong to the tenant. */
    @JsonProperty("shares")
    public List<String> shares;

}
