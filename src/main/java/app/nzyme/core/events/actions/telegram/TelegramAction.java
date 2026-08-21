package app.nzyme.core.events.actions.telegram;

import app.nzyme.core.NzymeNode;
import app.nzyme.core.crypto.Crypto;
import app.nzyme.core.events.actions.Action;
import app.nzyme.core.events.actions.ActionExecutionResult;
import app.nzyme.core.events.types.DetectionEvent;
import app.nzyme.core.events.types.SystemEvent;
import com.google.common.io.BaseEncoding;
import com.google.common.collect.Maps;
import okhttp3.*;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.joda.time.DateTime;
import tools.jackson.databind.ObjectMapper;

import java.util.Map;
import java.util.concurrent.TimeUnit;

/**
 * Sends events to a Telegram chat through the Bot API.
 *
 * Messages are formatted with Telegram's MarkdownV2, which requires a long
 * list of characters to be escaped — an unescaped one makes the API reject
 * the whole message, so {@link #escapeMarkdown} is applied to every value
 * that came from event data rather than from this class.
 */
public class TelegramAction implements Action {

    private static final Logger LOG = LogManager.getLogger(TelegramAction.class);

    private static final String API_BASE = "https://api.telegram.org/bot";

    private static final MediaType JSON = MediaType.get("application/json");

    private final NzymeNode nzyme;

    private final ObjectMapper om;
    private final OkHttpClient httpClient;

    /** Stored base64-wrapped and encrypted with the cluster key. */
    private final String encryptedBotToken;
    private final String chatId;
    private final Integer messageThreadId;

    public TelegramAction(NzymeNode nzyme, TelegramActionConfiguration configuration) {
        this.nzyme = nzyme;
        this.om = new ObjectMapper();

        this.httpClient = new OkHttpClient.Builder()
                .connectTimeout(15, TimeUnit.SECONDS)
                .readTimeout(15, TimeUnit.SECONDS)
                .writeTimeout(15, TimeUnit.SECONDS)
                .build();

        this.encryptedBotToken = configuration.botToken();
        this.chatId = configuration.chatId();
        this.messageThreadId = configuration.messageThreadId();
    }

    @Override
    public ActionExecutionResult execute(SystemEvent event) {
        LOG.info("Executing [{}] for event type [{}].", this.getClass().getCanonicalName(), event.type());

        String message = "*nzyme system event*\n"
                + "*" + escapeMarkdown(event.type().getHumanReadableName()) + "*\n\n"
                + escapeMarkdown(event.details()) + "\n\n"
                + "_" + escapeMarkdown(event.type().getCategory().toString()) + " · "
                + escapeMarkdown(event.timestamp().toString()) + "_";

        return send(message);
    }

    @Override
    public ActionExecutionResult execute(DetectionEvent event) {
        LOG.info("Executing [{}] for event type [{}].", this.getClass().getCanonicalName(), event.detectionType());

        String message = "*nzyme detection*\n"
                + "*" + escapeMarkdown(event.detectionType().getTitle()) + "*\n\n"
                + escapeMarkdown(event.details()) + "\n\n"
                + "_" + escapeMarkdown(event.detectionType().getSubsystem().name()) + " · "
                + escapeMarkdown(event.timestamp().toString()) + "_";

        return send(message);
    }

    private ActionExecutionResult send(String message) {
        String botToken;
        try {
            // Decode before decrypting: the value is stored as base64 over the
            // ciphertext, not as the ciphertext bytes themselves.
            botToken = new String(nzyme.getCrypto().decryptWithClusterKey(
                    BaseEncoding.base64().decode(encryptedBotToken)
            ));
        } catch (Crypto.CryptoOperationException e) {
            LOG.error("Could not decrypt Telegram bot token.", e);
            return ActionExecutionResult.FAILURE;
        }

        Map<String, Object> payload = Maps.newHashMap();
        payload.put("chat_id", chatId);
        payload.put("text", message);
        payload.put("parse_mode", "MarkdownV2");
        payload.put("disable_web_page_preview", true);

        if (messageThreadId != null) {
            payload.put("message_thread_id", messageThreadId);
        }

        Request request = new Request.Builder()
                .url(API_BASE + botToken + "/sendMessage")
                .post(RequestBody.create(om.writeValueAsString(payload), JSON))
                .build();

        try (Response response = httpClient.newCall(request).execute()) {
            if (!response.isSuccessful()) {
                // The body carries Telegram's reason for the rejection, which
                // is the only useful part when a message is malformed. The bot
                // token is never in the body, only in the URL.
                String body = response.body() == null ? "<no body>" : response.body().string();
                LOG.error("Telegram API returned HTTP {} for chat [{}]: {}",
                        response.code(), chatId, body);

                return ActionExecutionResult.FAILURE;
            }
        } catch (Exception e) {
            LOG.error("Could not send Telegram message to chat [{}].", chatId, e);
            return ActionExecutionResult.FAILURE;
        }

        return ActionExecutionResult.SUCCESS;
    }

    /**
     * Escapes every character MarkdownV2 reserves. Telegram rejects the whole
     * message if any of these appear unescaped, and event details routinely
     * contain dots, dashes and parentheses.
     */
    private static String escapeMarkdown(String value) {
        if (value == null) {
            return "";
        }

        StringBuilder sb = new StringBuilder(value.length());

        for (char c : value.toCharArray()) {
            if ("_*[]()~`>#+-=|{}.!\\".indexOf(c) >= 0) {
                sb.append('\\');
            }

            sb.append(c);
        }

        return sb.toString();
    }

}
