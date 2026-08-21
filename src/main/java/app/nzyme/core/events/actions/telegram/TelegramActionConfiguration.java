package app.nzyme.core.events.actions.telegram;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;
import jakarta.annotation.Nullable;

@AutoValue
public abstract class TelegramActionConfiguration {

    /**
     * Bot token from BotFather. This is a bearer credential for the entire
     * bot, not just this chat — anyone holding it can read and send every
     * message the bot can see.
     */
    @JsonProperty("bot_token")
    public abstract String botToken();

    /** Target chat. Negative for groups and supergroups, positive for a direct chat. */
    @JsonProperty("chat_id")
    public abstract String chatId();

    /** Optional forum topic within a supergroup. */
    @Nullable
    @JsonProperty("message_thread_id")
    public abstract Integer messageThreadId();

    @JsonCreator
    public static TelegramActionConfiguration create(@JsonProperty("bot_token") String botToken,
                                                     @JsonProperty("chat_id") String chatId,
                                                     @JsonProperty("message_thread_id") Integer messageThreadId) {
        return builder()
                .botToken(botToken)
                .chatId(chatId)
                .messageThreadId(messageThreadId)
                .build();
    }

    public static Builder builder() {
        return new AutoValue_TelegramActionConfiguration.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder botToken(String botToken);

        public abstract Builder chatId(String chatId);

        public abstract Builder messageThreadId(Integer messageThreadId);

        public abstract TelegramActionConfiguration build();
    }

}
