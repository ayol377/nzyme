package app.nzyme.core.events.actions.sentinelone;

import app.nzyme.core.NzymeNode;
import app.nzyme.core.crypto.Crypto;
import app.nzyme.core.detection.alerts.DetectionType;
import app.nzyme.core.events.actions.Action;
import app.nzyme.core.events.actions.ActionExecutionResult;
import app.nzyme.core.events.types.DetectionEvent;
import app.nzyme.core.events.types.SystemEvent;
import com.google.common.collect.ImmutableMap;
import com.google.common.io.BaseEncoding;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;

/**
 * Raises detections as alerts in SentinelOne Unified Alert Management through the UAM Ingest API, so they show up
 * as nzyme alerts rather than as STAR alerts over Data Lake events (see {@link SentinelOneAction} for that route).
 *
 * Each detection becomes one OCSF "S1 Security Alert" (class 99602001). Its finding UID is the nzyme alert UUID,
 * so a repeat of the same alert updates the alert UAM already has. System events are not alerts and are skipped.
 *
 * Actions run on the thread that raised the event, so the HTTP work is handed to {@link UamIngestShipper}.
 */
public class SentinelOneUamAction implements Action {

    private static final Logger LOG = LogManager.getLogger(SentinelOneUamAction.class);

    static final long CLASS_UID = 99602001L;
    static final int ACTIVITY_CREATE = 1;
    static final int ATTACK_SURFACE_NETWORK = 2;

    // s1_classification_id. Unlisted types are Network.
    static final int CLASSIFICATION_NETWORK = 26;
    private static final Map<DetectionType, Integer> CLASSIFICATION = ImmutableMap.<DetectionType, Integer>builder()
            .put(DetectionType.DOT11_BANDIT_CONTACT, 32) // Rogue
            .put(DetectionType.DOT11_UNAPPROVED_SSID, 32)
            .put(DetectionType.DOT11_UNAPPROVED_CLIENT, 32)
            .put(DetectionType.SPOOFING_DHCP_ROGUE_SERVER, 32)
            .put(DetectionType.BEACON_ACTIVITY_SUSPICIOUS, 6) // Command and Control
            .put(DetectionType.BEACON_ACTIVITY_MALICIOUS, 6)
            .put(DetectionType.RECON_SCAN_NEW, 11) // Enumeration
            .put(DetectionType.RECON_FINGERPRINTING_NEW, 11)
            .build();

    private static final Map<Integer, String> SEVERITY_NAMES = Map.of(
            SentinelOneAction.INFORMATIONAL, "informational", SentinelOneAction.LOW, "low",
            SentinelOneAction.MEDIUM, "medium", SentinelOneAction.HIGH, "high", SentinelOneAction.CRITICAL, "critical"
    );

    private final NzymeNode nzyme;
    private final SentinelOneUamActionConfiguration configuration;

    public SentinelOneUamAction(NzymeNode nzyme, SentinelOneUamActionConfiguration configuration) {
        this.nzyme = nzyme;
        this.configuration = configuration;
    }

    @Override
    public ActionExecutionResult execute(SystemEvent event) {
        LOG.debug("Not sending system event [{}] to SentinelOne UAM: it only takes alerts.", event.type());
        return ActionExecutionResult.SUCCESS;
    }

    @Override
    public ActionExecutionResult execute(DetectionEvent event) {
        String apiToken;
        try {
            // Stored as base64 over the ciphertext, not the ciphertext bytes.
            apiToken = new String(nzyme.getCrypto().decryptWithClusterKey(
                    BaseEncoding.base64().decode(configuration.apiToken())
            ));
        } catch (Crypto.CryptoOperationException e) {
            LOG.error("Could not decrypt SentinelOne API token.", e);
            return ActionExecutionResult.FAILURE;
        }

        Map<String, Object> alert = securityAlert(
                event, nzyme.getVersion().getVersionString(), nzyme.getBaseConfiguration().name()
        );

        boolean queued = UamIngestShipper.instance().submit(
                configuration.ingestUrl(), apiToken, configuration.scope(), event.alertId().toString(), alert
        );

        return queued ? ActionExecutionResult.SUCCESS : ActionExecutionResult.FAILURE;
    }

    /**
     * An OCSF S1 Security Alert with the fields UAM requires. UAM accepts the request before it validates the
     * alert and drops an invalid one silently, so every required field is always set.
     */
    static Map<String, Object> securityAlert(DetectionEvent event, String productVersion, String nodeName) {
        int severity = SentinelOneAction.severityOf(event.detectionType());
        long time = event.timestamp().getMillis();

        Map<String, Object> alert = new LinkedHashMap<>();
        alert.put("finding_info", Map.of(
                "uid", event.alertId().toString(),
                "title", event.detectionType().getTitle(),
                "desc", description(event)
        ));
        alert.put("resources", List.of(resource(event, nodeName)));
        alert.put("severity_id", severity);
        alert.put("severity", SEVERITY_NAMES.get(severity));
        alert.put("category_uid", 2);
        alert.put("category_name", "Findings");
        alert.put("class_uid", CLASS_UID);
        alert.put("class_name", "S1 Security Alert");
        alert.put("activity_id", ACTIVITY_CREATE);
        alert.put("type_uid", CLASS_UID * 100 + ACTIVITY_CREATE);
        alert.put("type_name", "S1 Security Alert: Create");
        alert.put("time", time);
        alert.put("attack_surface_ids", List.of(ATTACK_SURFACE_NETWORK));
        alert.put("state_id", 1);
        alert.put("s1_classification_id", CLASSIFICATION.getOrDefault(event.detectionType(), CLASSIFICATION_NETWORK));
        alert.put("metadata", Map.of(
                "version", SentinelOneAction.OCSF_VERSION,
                "extension", Map.of("name", "s1", "uid", "998", "version", "0.1.0"),
                "product", Map.of(
                        "name", SentinelOneAction.PRODUCT,
                        "vendor_name", SentinelOneAction.PRODUCT,
                        "version", productVersion
                ),
                "logged_time", time,
                "modified_time", time
        ));

        return alert;
    }

    /**
     * Which party of a detection UAM should attach the alert to, as {MAC attribute, IP attribute} pairs tried in
     * order. UAM takes one asset per alert, so this is the one an analyst acts on: the host a scan or redirect is
     * aimed at, the internal host that beacons or tunnels, and for spoofing the device doing it (it has many
     * victims). The other parties stay in the description.
     */
    private static final Map<DetectionType, List<String[]>> SUBJECT = ImmutableMap.<DetectionType, List<String[]>>builder()
            .put(DetectionType.RECON_SCAN_NEW, List.<String[]>of(new String[]{"target_mac", "target_address"}, new String[]{null, "target"}))
            .put(DetectionType.RECON_FINGERPRINTING_NEW, List.<String[]>of(new String[]{"target_mac", "target_address"}, new String[]{null, "target"}))
            .put(DetectionType.ICMP_REDIRECT, List.<String[]>of(new String[]{"target_mac", "target_address"}))
            .put(DetectionType.ICMP_TUNNEL, List.<String[]>of(new String[]{"source_mac", "source_address"}))
            .put(DetectionType.ICMP_TRACEROUTE, List.<String[]>of(new String[]{"source_mac", "source_address"}))
            .put(DetectionType.BEACON_NEW, List.<String[]>of(new String[]{"source_mac", "source_address"}))
            .put(DetectionType.BEACON_NEW_SOURCE, List.<String[]>of(new String[]{"source_mac", "source_address"}))
            .put(DetectionType.BEACON_ACTIVITY_SUSPICIOUS, List.<String[]>of(new String[]{"source_mac", "source_address"}))
            .put(DetectionType.BEACON_ACTIVITY_MALICIOUS, List.<String[]>of(new String[]{"source_mac", "source_address"}))
            .put(DetectionType.DNS_TUNNEL, List.<String[]>of(new String[]{"client_mac", "client_address"}))
            .put(DetectionType.SPOOFING_ARP_NEW, List.<String[]>of(new String[]{"spoofer_mac", null}))
            .put(DetectionType.SPOOFING_DNS_NEW, List.<String[]>of(new String[]{"spoofer_mac", null}))
            .put(DetectionType.SPOOFING_NAME_RESOLUTION_POISONING, List.<String[]>of(new String[]{"responder_mac", null}))
            .put(DetectionType.SPOOFING_DHCP_ROGUE_SERVER, List.<String[]>of(new String[]{"server_mac", "server_address"}))
            .put(DetectionType.SPOOFING_DHCP_PARAMETERS_CHANGED, List.<String[]>of(new String[]{"server_mac", "server_address"}))
            .build();

    // After the detection's own subject: the most specific party any detector names.
    private static final List<String[]> FALLBACK_SUBJECTS = List.of(
            new String[]{"target_mac", "target_address"},
            new String[]{"client_mac", "client_address"},
            new String[]{"mac", null},
            new String[]{"bssid", null},
            new String[]{"source_mac", "source_address"},
            new String[]{"server_mac", "server_address"}
    );

    /**
     * The asset the alert is about. UAM creates an asset for a UID it does not know and rejects UIDs with spaces
     * or other unusual characters, so UIDs are reduced to letters, digits and hyphens. A MAC identifies a device
     * better than an IP, so it is the UID whenever the detection names one. Without a device, an SSID, a UAV, the
     * tap or finally the node that raised the alert stands in.
     */
    static Map<String, Object> resource(DetectionEvent event, String nodeName) {
        Map<String, String> source = event.attributes() == null ? Map.of() : event.attributes();

        // The detection's own subject first, then any party it names, so a renamed attribute never falls to the node.
        List<String[]> subjects = new java.util.ArrayList<>(SUBJECT.getOrDefault(event.detectionType(), List.of()));
        subjects.addAll(FALLBACK_SUBJECTS);

        for (String[] subject : subjects) {
            Optional<Map<String, Object>> device = device(value(source, subject[0]), value(source, subject[1]));
            if (device.isPresent()) {
                return device.get();
            }
        }

        if (value(source, "ssid") != null) {
            return Map.of("uid", "nzyme-ssid-" + safeId(source.get("ssid")), "name", source.get("ssid").trim(), "type", "wifi_network");
        }
        if (value(source, "identifier") != null) {
            return Map.of("uid", "nzyme-uav-" + safeId(source.get("identifier")), "name", source.get("identifier").trim(), "type", "uav");
        }
        if (value(source, "tap_name") != null) {
            return Map.of("uid", "nzyme-tap-" + safeId(source.get("tap_name")), "name", source.get("tap_name").trim(), "type", "nzyme_tap");
        }

        return Map.of("uid", "nzyme-node-" + safeId(nodeName), "name", nodeName, "type", "nzyme_node");
    }

    private static Optional<Map<String, Object>> device(String mac, String ip) {
        String digits = mac == null ? "" : mac.toLowerCase().replaceAll("[^0-9a-f]", "");

        if (!digits.isEmpty()) {
            String name = ip == null ? mac.trim() : ip.trim() + " (" + mac.trim() + ")";
            return Optional.of(Map.of("uid", "nzyme-mac-" + digits, "name", name, "type", "network_device"));
        }

        if (ip != null) {
            return Optional.of(Map.of("uid", "nzyme-ip-" + safeId(ip), "name", ip.trim(), "type", "network_device"));
        }

        return Optional.empty();
    }

    private static String value(Map<String, String> source, String key) {
        if (key == null) {
            return null;
        }
        String value = source.get(key);
        return value == null || value.isBlank() ? null : value;
    }

    /** The detector's sentence, then every attribute it carried, since UAM keeps no free-form fields. */
    static String description(DetectionEvent event) {
        StringBuilder desc = new StringBuilder(event.details() == null ? "" : event.details());

        if (event.attributes() != null && !event.attributes().isEmpty()) {
            desc.append("\n");
            new TreeMap<>(event.attributes()).forEach((key, value) -> {
                if (value != null) {
                    desc.append("\n").append(key).append(": ").append(value);
                }
            });
        }

        desc.append("\n\nDetection: ").append(event.detectionType().name());
        return desc.toString();
    }

    private static String safeId(String value) {
        String id = value == null ? "" : value.trim().toLowerCase().replaceAll("[^a-z0-9-]+", "-");
        return id.isEmpty() ? "unknown" : id;
    }

}
