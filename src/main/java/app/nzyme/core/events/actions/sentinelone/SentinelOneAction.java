package app.nzyme.core.events.actions.sentinelone;

import app.nzyme.core.NzymeNode;
import app.nzyme.core.crypto.Crypto;
import app.nzyme.core.detection.alerts.DetectionType;
import app.nzyme.core.events.actions.Action;
import app.nzyme.core.events.actions.ActionExecutionResult;
import app.nzyme.core.events.types.DetectionEvent;
import app.nzyme.core.events.types.SystemEvent;
import com.google.common.collect.ImmutableMap;
import com.google.common.collect.Maps;
import com.google.common.io.BaseEncoding;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;

import java.util.Map;

/**
 * Sends events to SentinelOne Singularity Data Lake through the DataSet addEvents API, already shaped as OCSF so
 * the Data Lake needs no parser.
 *
 * Detections become OCSF Detection Findings (class 2004). A Custom Detection Rule over those turns them into
 * Unified Alert Management alerts: UAM has no write API, so this is how third-party alerts reach it. System events
 * are sent without an OCSF class, so they can be searched but never match a finding rule.
 *
 * Actions are built per event and run on the thread that raised it, so the HTTP work is handed to
 * {@link DataLakeShipper}.
 */
public class SentinelOneAction implements Action {

    private static final Logger LOG = LogManager.getLogger(SentinelOneAction.class);

    static final String PRODUCT = "nzyme";
    static final String OCSF_VERSION = "1.1.0";

    // OCSF severity_id. nzyme does not grade detections, so this table does. Unlisted types are Medium.
    static final int INFORMATIONAL = 1, LOW = 2, MEDIUM = 3, HIGH = 4, CRITICAL = 5;

    private static final Map<DetectionType, Integer> SEVERITY = ImmutableMap.<DetectionType, Integer>builder()
            .put(DetectionType.DOT11_BANDIT_CONTACT, HIGH)
            .put(DetectionType.DOT11_MONITOR_BSSID, HIGH)
            .put(DetectionType.DOT11_MONITOR_FINGERPRINT, HIGH)
            .put(DetectionType.DOT11_MONITOR_SECURITY_SUITE, HIGH)
            .put(DetectionType.DOT11_MONITOR_SIGNAL_TRACK, HIGH)
            .put(DetectionType.DOT11_MONITOR_DISCO_ANOMALIES, HIGH)
            .put(DetectionType.UAV_DETECTED_CLASSIFICATION_HOSTILE, HIGH)
            .put(DetectionType.BEACON_ACTIVITY_MALICIOUS, CRITICAL)
            .put(DetectionType.SPOOFING_ARP_NEW, HIGH)
            .put(DetectionType.SPOOFING_DHCP_ROGUE_SERVER, HIGH)
            .put(DetectionType.SPOOFING_DNS_NEW, HIGH)
            .put(DetectionType.SPOOFING_NAME_RESOLUTION_POISONING, HIGH)
            .put(DetectionType.BEACON_ACTIVITY_SUSPICIOUS, HIGH)
            .put(DetectionType.DNS_TUNNEL, HIGH)
            .put(DetectionType.ICMP_TUNNEL, HIGH)
            .put(DetectionType.ICMP_REDIRECT, HIGH)
            .put(DetectionType.ICMP_TRACEROUTE, LOW)
            .put(DetectionType.BEACON_NEW, LOW)
            .put(DetectionType.BEACON_NEW_SOURCE, LOW)
            .put(DetectionType.ASSETS_IDENTITY_CHANGED, LOW)
            .put(DetectionType.ASSETS_MAC_CHANGED, LOW)
            .put(DetectionType.ASSETS_NEW, LOW)
            .put(DetectionType.ASSETS_DHCP_FINGERPRINT_NEW, LOW)
            .put(DetectionType.UAV_DETECTED_CLASSIFICATION_NEUTRAL, LOW)
            .put(DetectionType.UAV_DETECTED_CLASSIFICATION_FRIENDLY, INFORMATIONAL)
            .build();

    private static final Map<Integer, String> SEVERITY_NAMES = Map.of(
            INFORMATIONAL, "Informational", LOW, "Low", MEDIUM, "Medium", HIGH, "High", CRITICAL, "Critical"
    );

    private final NzymeNode nzyme;
    private final SentinelOneActionConfiguration configuration;

    public SentinelOneAction(NzymeNode nzyme, SentinelOneActionConfiguration configuration) {
        this.nzyme = nzyme;
        this.configuration = configuration;
    }

    @Override
    public ActionExecutionResult execute(SystemEvent event) {
        Map<String, Object> attrs = productAttributes(nzyme.getVersion().getVersionString());
        attrs.put("time", event.timestamp().getMillis());
        attrs.put("message", event.details());
        attrs.put("severity_id", INFORMATIONAL);
        attrs.put("severity", SEVERITY_NAMES.get(INFORMATIONAL));
        attrs.put("unmapped.event_kind", "system");
        attrs.put("unmapped.event_type", event.type().name());
        attrs.put("unmapped.event_category", event.type().getCategory().name());

        return ship(event.timestamp().getMillis(), INFORMATIONAL, attrs);
    }

    @Override
    public ActionExecutionResult execute(DetectionEvent event) {
        int severity = severityOf(event.detectionType());
        Map<String, Object> attrs = detectionFinding(event, severity, nzyme.getVersion().getVersionString());

        return ship(event.timestamp().getMillis(), severity, attrs);
    }

    private ActionExecutionResult ship(long epochMillis, int severity, Map<String, Object> attrs) {
        String writeKey;
        try {
            // Stored as base64 over the ciphertext, not the ciphertext bytes.
            writeKey = new String(nzyme.getCrypto().decryptWithClusterKey(
                    BaseEncoding.base64().decode(configuration.writeKey())
            ));
        } catch (Crypto.CryptoOperationException e) {
            LOG.error("Could not decrypt SentinelOne write key.", e);
            return ActionExecutionResult.FAILURE;
        }

        boolean queued = DataLakeShipper.instance().submit(
                configuration.ingestUrl(),
                writeKey,
                nzyme.getBaseConfiguration().name(),
                epochMillis,
                dataSetSeverity(severity),
                attrs
        );

        return queued ? ActionExecutionResult.SUCCESS : ActionExecutionResult.FAILURE;
    }

    static int severityOf(DetectionType type) {
        return SEVERITY.getOrDefault(type, MEDIUM);
    }

    /** DataSet sev runs 0 (finest) to 6 (fatal). Informational and Low both read as info. */
    static int dataSetSeverity(int ocsfSeverity) {
        return switch (ocsfSeverity) {
            case MEDIUM -> 4;
            case HIGH -> 5;
            case CRITICAL -> 6;
            default -> 3;
        };
    }

    /**
     * An OCSF 1.1 Detection Finding, as the flat dotted attribute names the Data Lake queries by. Every attribute
     * the detection carried is kept under unmapped.*, OCSF's place for source fields without a home.
     */
    static Map<String, Object> detectionFinding(DetectionEvent event, int severity, String productVersion) {
        Map<String, Object> attrs = productAttributes(productVersion);

        attrs.put("class_uid", 2004);
        attrs.put("class_name", "Detection Finding");
        attrs.put("category_uid", 2);
        attrs.put("category_name", "Findings");
        attrs.put("activity_id", 1);
        attrs.put("activity_name", "Create");
        attrs.put("type_uid", 200401);
        attrs.put("type_name", "Detection Finding: Create");
        attrs.put("status_id", 1);
        attrs.put("status", "New");
        attrs.put("time", event.timestamp().getMillis());
        attrs.put("severity_id", severity);
        attrs.put("severity", SEVERITY_NAMES.get(severity));
        attrs.put("message", event.details());

        attrs.put("metadata.uid", event.alertId().toString());
        attrs.put("finding_info.uid", event.alertId().toString());
        attrs.put("finding_info.title", event.detectionType().getTitle());
        attrs.put("finding_info.desc", event.details());
        attrs.put("finding_info.analytic.name", event.detectionType().name());
        attrs.put("finding_info.analytic.type_id", 1);
        attrs.put("finding_info.analytic.type", "Rule");
        attrs.put("finding_info.analytic.category", event.detectionType().getSubsystem().name());

        Map<String, String> source = event.attributes() == null ? Map.of() : event.attributes();

        // The device the finding is about: a client if there is one, otherwise the access point.
        for (String key : new String[]{"client_mac", "mac", "bssid"}) {
            String mac = source.get(key);
            if (mac != null && !mac.isBlank()) {
                attrs.put("device.mac", mac);
                break;
            }
        }

        source.forEach((key, value) -> {
            if (value != null) {
                attrs.put("unmapped." + key, value);
            }
        });

        return attrs;
    }

    private static Map<String, Object> productAttributes(String productVersion) {
        Map<String, Object> attrs = Maps.newLinkedHashMap();
        attrs.put("dataSource.name", PRODUCT);
        attrs.put("dataSource.vendor", PRODUCT);
        attrs.put("dataSource.category", "security");
        attrs.put("metadata.version", OCSF_VERSION);
        attrs.put("metadata.product.name", PRODUCT);
        attrs.put("metadata.product.vendor_name", PRODUCT);
        attrs.put("metadata.product.version", productVersion);
        return attrs;
    }

}
