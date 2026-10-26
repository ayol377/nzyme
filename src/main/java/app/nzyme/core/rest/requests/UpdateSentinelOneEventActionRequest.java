package app.nzyme.core.rest.requests;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;
import jakarta.validation.constraints.NotEmpty;

@AutoValue
public abstract class UpdateSentinelOneEventActionRequest {

    @NotEmpty
    public abstract String name();

    @NotEmpty
    public abstract String description();

    @NotEmpty
    public abstract String ingestUrl();

    @NotEmpty
    public abstract String writeKey();

    @JsonCreator
    public static UpdateSentinelOneEventActionRequest create(@JsonProperty("name") String name,
                                                             @JsonProperty("description") String description,
                                                             @JsonProperty("ingest_url") String ingestUrl,
                                                             @JsonProperty("write_key") String writeKey) {
        return builder()
                .name(name)
                .description(description)
                .ingestUrl(ingestUrl)
                .writeKey(writeKey)
                .build();
    }

    public static Builder builder() {
        return new AutoValue_UpdateSentinelOneEventActionRequest.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder name(String name);

        public abstract Builder description(String description);

        public abstract Builder ingestUrl(String ingestUrl);

        public abstract Builder writeKey(String writeKey);

        public abstract UpdateSentinelOneEventActionRequest build();
    }

}
