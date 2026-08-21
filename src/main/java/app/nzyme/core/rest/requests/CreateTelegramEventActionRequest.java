package app.nzyme.core.rest.requests;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;
import jakarta.annotation.Nullable;
import jakarta.validation.constraints.NotEmpty;

import java.util.UUID;

@AutoValue
public abstract class CreateTelegramEventActionRequest {

    @NotEmpty
    public abstract String name();

    @NotEmpty
    public abstract String description();

    @NotEmpty
    public abstract String botToken();

    @NotEmpty
    public abstract String chatId();

    @Nullable
    public abstract Integer messageThreadId();

    @Nullable
    public abstract UUID organizationId();

    @JsonCreator
    public static CreateTelegramEventActionRequest create(
                                     @JsonProperty("name") String name,
                                     @JsonProperty("description") String description,
                                     @JsonProperty("bot_token") String botToken,
                                     @JsonProperty("chat_id") String chatId,
                                     @JsonProperty("message_thread_id") Integer messageThreadId,
                                     @JsonProperty("organization_id") UUID organizationId) {
        return builder()
                .name(name)
                .description(description)
                .botToken(botToken)
                .chatId(chatId)
                .messageThreadId(messageThreadId)
                .organizationId(organizationId)
                .build();
    }

    public static Builder builder() {
        return new AutoValue_CreateTelegramEventActionRequest.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder name(String name);

        public abstract Builder description(String description);

        public abstract Builder botToken(String botToken);

        public abstract Builder chatId(String chatId);

        public abstract Builder messageThreadId(Integer messageThreadId);

        public abstract Builder organizationId(UUID organizationId);

        public abstract CreateTelegramEventActionRequest build();
    }
}
