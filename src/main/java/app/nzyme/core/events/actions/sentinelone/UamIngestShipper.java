package app.nzyme.core.events.actions.sentinelone;

import com.google.common.util.concurrent.ThreadFactoryBuilder;
import okhttp3.MediaType;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import okhttp3.Response;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import tools.jackson.databind.ObjectMapper;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Map;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import java.util.zip.GZIPOutputStream;

/**
 * The one sender of UAM alerts on this node: a single worker with a bounded queue, so HTTP and retries stay off the
 * threads that raise events and an outage drops alerts with a log line instead of growing without limit.
 */
final class UamIngestShipper {

    private static final Logger LOG = LogManager.getLogger(UamIngestShipper.class);

    private static final UamIngestShipper INSTANCE = new UamIngestShipper();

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
            new ThreadFactoryBuilder().setDaemon(true).setNameFormat("sentinelone-uam-%d").build());

    static UamIngestShipper instance() {
        return INSTANCE;
    }

    /** Queues one alert. Returns false if the queue is full and the alert was dropped. */
    boolean submit(String ingestUrl, String apiToken, String scope, String traceId, Map<String, Object> alert) {
        try {
            worker.execute(() -> send(ingestUrl, apiToken, scope, traceId, alert));
            return true;
        } catch (RejectedExecutionException e) {
            LOG.error("SentinelOne UAM queue is full ({} alerts). Dropping alert.", QUEUE_CAPACITY);
            return false;
        }
    }

    private void send(String ingestUrl, String apiToken, String scope, String traceId, Map<String, Object> alert) {
        byte[] body;
        try {
            body = gzip(om.writeValueAsBytes(alert));
        } catch (IOException e) {
            LOG.error("Could not compress SentinelOne UAM alert. Dropping it.", e);
            return;
        }

        for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
            Outcome outcome = post(ingestUrl + "/v1/alerts", apiToken, scope, traceId, body);

            if (outcome != Outcome.RETRY) {
                return; // Accepted, or rejected and logged by post(): sending it again would be rejected again.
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

        LOG.error("SentinelOne UAM did not accept alert [{}] after {} attempts. Dropping it.", traceId, MAX_ATTEMPTS);
    }

    private Outcome post(String url, String apiToken, String scope, String traceId, byte[] body) {
        Request request = new Request.Builder()
                .url(url)
                .header("Authorization", "Bearer " + apiToken)
                .header("Content-Encoding", "gzip")
                .header("S1-Scope", scope)
                .header("S1-Trace-Id", traceId)
                .post(RequestBody.create(body, JSON))
                .build();

        try (Response response = http.newCall(request).execute()) {
            Outcome outcome = classify(response.code());

            if (outcome != Outcome.ACCEPTED) {
                // The response never echoes the token, which only travels in the Authorization header.
                String responseBody = response.body() == null ? "" : response.body().string();
                LOG.warn("SentinelOne UAM answered HTTP {} for alert [{}]: {}", response.code(), traceId, responseBody);
            }

            return outcome;
        } catch (Exception e) {
            LOG.warn("Could not reach SentinelOne UAM at [{}]: {}", url, e.getMessage());
            return Outcome.RETRY;
        }
    }

    /**
     * Throttling and server trouble are worth another try; any other non-2xx is not. A 202 only means the gateway
     * took the request: UAM validates the alert later and drops an invalid one without telling the sender.
     */
    static Outcome classify(int httpCode) {
        if (httpCode == 429 || httpCode >= 500) {
            return Outcome.RETRY;
        }

        return httpCode >= 200 && httpCode < 300 ? Outcome.ACCEPTED : Outcome.REJECTED;
    }

    static byte[] gzip(byte[] data) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (GZIPOutputStream gz = new GZIPOutputStream(out)) {
            gz.write(data);
        }
        return out.toByteArray();
    }

    enum Outcome {
        ACCEPTED, RETRY, REJECTED
    }

}
