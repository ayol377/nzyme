package app.nzyme.core.rest.requests;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;
import jakarta.annotation.Nullable;
import jakarta.validation.constraints.NotEmpty;

import java.util.UUID;

@AutoValue
public abstract class CreateSentinelOneUamEventActionRequest {

    @NotEmpty
    public abstract String name();

    @NotEmpty
    public abstract String description();

    @NotEmpty
    public abstract String ingestUrl();

    @NotEmpty
    public abstract String apiToken();

    @NotEmpty
    public abstract String scope();

    @Nullable
    public abstract UUID organizationId();

    @JsonCreator
    public static CreateSentinelOneUamEventActionRequest create(@JsonProperty("name") String name,
                                                             @JsonProperty("description") String description,
                                                             @JsonProperty("ingest_url") String ingestUrl,
                                                             @JsonProperty("api_token") String apiToken,
                                                             @JsonProperty("scope") String scope,
                                                             @JsonProperty("organization_id") UUID organizationId) {
        return builder()
                .name(name)
                .description(description)
                .ingestUrl(ingestUrl)
                .apiToken(apiToken)
                .scope(scope)
                .organizationId(organizationId)
                .build();
    }

    public static Builder builder() {
        return new AutoValue_CreateSentinelOneUamEventActionRequest.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder name(String name);

        public abstract Builder description(String description);

        public abstract Builder ingestUrl(String ingestUrl);

        public abstract Builder apiToken(String apiToken);

        public abstract Builder scope(String scope);

        public abstract Builder organizationId(UUID organizationId);

        public abstract CreateSentinelOneUamEventActionRequest build();
    }

}
