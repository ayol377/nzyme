package app.nzyme.core.events.actions.sentinelone;

import com.google.common.collect.Maps;
import com.google.common.hash.Hashing;
import com.google.common.util.concurrent.ThreadFactoryBuilder;
import okhttp3.MediaType;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import okhttp3.Response;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

/**
 * The one sender of Data Lake events on this node.
 *
 * addEvents requires strictly increasing timestamps within a session, so requests for one session must never
 * overlap, and SentinelOne caps how many sessions an account may open. A single worker thread with one long-lived
 * session per destination satisfies both, and keeps HTTP and retries off the threads that raise events. The queue is
 * bounded, so an outage drops events with a log line instead of growing without limit.
 */
final class DataLakeShipper {

    private static final Logger LOG = LogManager.getLogger(DataLakeShipper.class);

    private static final DataLakeShipper INSTANCE = new DataLakeShipper();

    private static final MediaType JSON = MediaType.get("application/json");
    private static final int QUEUE_CAPACITY = 10_000;
    private static final int MAX_ATTEMPTS = 6; // waits 1, 2, 4, 8 and 16 seconds between them

    private final ObjectMapper om = new ObjectMapper();

    private final OkHttpClient http = new OkHttpClient.Builder()
            .connectTimeout(15, TimeUnit.SECONDS)
            .readTimeout(30, TimeUnit.SECONDS)
            .writeTimeout(15, TimeUnit.SECONDS)
            .build();

    private final ThreadPoolExecutor worker = new ThreadPoolExecutor(1, 1, 0, TimeUnit.MILLISECONDS,
            new LinkedBlockingQueue<>(QUEUE_CAPACITY),
            new ThreadFactoryBuilder().setDaemon(true).setNameFormat("sentinelone-datalake-%d").build());

    // Only ever touched by the worker thread.
    private final Map<String, Session> sessions = Maps.newHashMap();

    static DataLakeShipper instance() {
        return INSTANCE;
    }

    /** Queues one event. Returns false if the queue is full and the event was dropped. */
    boolean submit(String ingestUrl, String writeKey, String serverHost, long epochMillis, int sev,
                   Map<String, Object> attrs) {
        try {
            worker.execute(() -> send(ingestUrl, writeKey, serverHost, epochMillis, sev, attrs));
            return true;
        } catch (RejectedExecutionException e) {
            LOG.error("SentinelOne Data Lake queue is full ({} events). Dropping event.", QUEUE_CAPACITY);
            return false;
        }
    }

    private void send(String ingestUrl, String writeKey, String serverHost, long epochMillis, int sev,
                      Map<String, Object> attrs) {
        // One session per destination and key. The key is hashed so it is not kept as a map key in the clear.
        String destination = ingestUrl + "|" + Hashing.sha256().hashString(writeKey, StandardCharsets.UTF_8);
        Session session = sessions.computeIfAbsent(destination, d -> new Session(UUID.randomUUID().toString()));
        long ts = session.next(epochMillis * 1_000_000L);

        byte[] body = om.writeValueAsBytes(Map.of(
                "session", session.id,
                "sessionInfo", Map.of("serverHost", serverHost),
                "events", List.of(Map.of("ts", Long.toString(ts), "sev", sev, "attrs", attrs))
        ));

        for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
            Outcome outcome = post(ingestUrl + "/api/addEvents", writeKey, body);

            if (outcome == Outcome.ACCEPTED) {
                return;
            }

            if (outcome == Outcome.REJECTED) {
                return; // Logged by post(). Sending it again would only be rejected again.
            }

            if (attempt < MAX_ATTEMPTS) {
                try {
                    Thread.sleep(1000L << (attempt - 1));
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    return;
                }
            }
        }

        LOG.error("SentinelOne Data Lake did not accept an event after {} attempts. Dropping it.", MAX_ATTEMPTS);
    }

    private Outcome post(String url, String writeKey, byte[] body) {
        Request request = new Request.Builder()
                .url(url)
                .header("Authorization", "Bearer " + writeKey)
                .post(RequestBody.create(body, JSON))
                .build();

        try (Response response = http.newCall(request).execute()) {
            String responseBody = response.body() == null ? "" : response.body().string();
            String status = statusOf(responseBody);
            Outcome outcome = classify(response.code(), status);

            if (outcome != Outcome.ACCEPTED) {
                // The response never echoes the key, which only travels in the Authorization header.
                LOG.warn("SentinelOne Data Lake answered HTTP {} with status [{}]: {}",
                        response.code(), status, responseBody);
            }

            return outcome;
        } catch (Exception e) {
            LOG.warn("Could not reach SentinelOne Data Lake at [{}]: {}", url, e.getMessage());
            return Outcome.RETRY;
        }
    }

    private String statusOf(String responseBody) {
        try {
            JsonNode status = om.readTree(responseBody).get("status");
            return status == null ? null : status.asString();
        } catch (Exception e) {
            return null;
        }
    }

    /**
     * Server trouble and throttling are worth another try; anything the API calls a client error is not. A 2xx
     * without "success" is not taken as delivered, because the Data Lake can answer 200 to a request it did not
     * ingest.
     */
    static Outcome classify(int httpCode, String status) {
        if (httpCode == 429 || httpCode >= 500 || (status != null && status.startsWith("error/server"))) {
            return Outcome.RETRY;
        }

        if (httpCode >= 200 && httpCode < 300 && "success".equals(status)) {
            return Outcome.ACCEPTED;
        }

        return Outcome.REJECTED;
    }

    enum Outcome {
        ACCEPTED, RETRY, REJECTED
    }

    /** addEvents rejects a timestamp that does not increase within its session. */
    static final class Session {
        final String id;
        private long lastTs = 0;

        Session(String id) {
            this.id = id;
        }

        long next(long tsNanos) {
            lastTs = Math.max(tsNanos, lastTs + 1);
            return lastTs;
        }
    }

}
