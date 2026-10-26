package app.nzyme.core.rest.requests;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;
import jakarta.annotation.Nullable;
import jakarta.validation.constraints.NotEmpty;

import java.util.UUID;

@AutoValue
public abstract class CreateSentinelOneEventActionRequest {

    @NotEmpty
    public abstract String name();

    @NotEmpty
    public abstract String description();

    @NotEmpty
    public abstract String ingestUrl();

    @NotEmpty
    public abstract String writeKey();

    @Nullable
    public abstract UUID organizationId();

    @JsonCreator
    public static CreateSentinelOneEventActionRequest create(@JsonProperty("name") String name,
                                                             @JsonProperty("description") String description,
                                                             @JsonProperty("ingest_url") String ingestUrl,
                                                             @JsonProperty("write_key") String writeKey,
                                                             @JsonProperty("organization_id") UUID organizationId) {
        return builder()
                .name(name)
                .description(description)
                .ingestUrl(ingestUrl)
                .writeKey(writeKey)
                .organizationId(organizationId)
                .build();
    }

    public static Builder builder() {
        return new AutoValue_CreateSentinelOneEventActionRequest.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder name(String name);

        public abstract Builder description(String description);

        public abstract Builder ingestUrl(String ingestUrl);

        public abstract Builder writeKey(String writeKey);

        public abstract Builder organizationId(UUID organizationId);

        public abstract CreateSentinelOneEventActionRequest build();
    }

}
