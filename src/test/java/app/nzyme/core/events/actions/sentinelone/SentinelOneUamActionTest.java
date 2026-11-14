package app.nzyme.core.events.actions.sentinelone;

import app.nzyme.core.detection.alerts.DetectionType;
import app.nzyme.core.events.types.DetectionEvent;
import org.joda.time.DateTime;
import org.testng.annotations.Test;

import java.io.ByteArrayInputStream;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.zip.GZIPInputStream;

import static app.nzyme.core.events.actions.sentinelone.UamIngestShipper.Outcome.*;
import static org.testng.Assert.*;

public class SentinelOneUamActionTest {

    @Test
    public void testScopeIsAccountSiteGroup() {
        assertEquals(SentinelOneUamActionConfiguration.normalizeScope(" 123 "), Optional.of("123"));
        assertEquals(SentinelOneUamActionConfiguration.normalizeScope("123:456:789"), Optional.of("123:456:789"));

        for (String scope : new String[]{null, "", "abc", "123:", "1:2:3:4", "123 456", "<123>"}) {
            assertTrue(SentinelOneUamActionConfiguration.normalizeScope(scope).isEmpty(), String.valueOf(scope));
        }
    }

    @Test
    @SuppressWarnings("unchecked")
    public void testDetectionBecomesS1SecurityAlert() {
        UUID alertId = UUID.randomUUID();
        DateTime at = new DateTime(1_760_000_000_000L);
        DetectionEvent event = DetectionEvent.create(alertId, DetectionType.SPOOFING_NAME_RESOLUTION_POISONING,
                "Poisoned LLMNR answer.", Map.of("mac", "AA:BB:CC:DD:EE:FF", "protocol", "LLMNR"), at);

        Map<String, Object> alert = SentinelOneUamAction.securityAlert(event, "2.0.0", "nzyme-node-01");

        assertEquals(alert.get("class_uid"), 99602001L);
        assertEquals(alert.get("type_uid"), 9960200101L);
        assertEquals(alert.get("category_uid"), 2);
        assertEquals(alert.get("activity_id"), 1);
        assertEquals(alert.get("severity_id"), SentinelOneAction.HIGH);
        assertEquals(alert.get("time"), at.getMillis());
        assertEquals(alert.get("attack_surface_ids"), List.of(2));

        Map<String, Object> finding = (Map<String, Object>) alert.get("finding_info");
        assertEquals(finding.get("uid"), alertId.toString());
        assertEquals(finding.get("title"), DetectionType.SPOOFING_NAME_RESOLUTION_POISONING.getTitle());
        assertTrue(((String) finding.get("desc")).contains("protocol: LLMNR"));

        Map<String, Object> resource = ((List<Map<String, Object>>) alert.get("resources")).get(0);
        assertEquals(resource.get("uid"), "nzyme-mac-aabbccddeeff");
        assertEquals(resource.get("name"), "AA:BB:CC:DD:EE:FF");

        Map<String, Object> product = (Map<String, Object>) ((Map<String, Object>) alert.get("metadata")).get("product");
        assertEquals(product.get("vendor_name"), "nzyme");
    }

    @Test
    @SuppressWarnings("unchecked")
    public void testNodeStandsInWithoutDevice() {
        DetectionEvent event = DetectionEvent.create(UUID.randomUUID(), DetectionType.RECON_SCAN_NEW,
                "Port scan.", Map.of(), DateTime.now());

        Map<String, Object> alert = SentinelOneUamAction.securityAlert(event, "2.0.0", "Nzyme Node 01");
        Map<String, Object> resource = ((List<Map<String, Object>>) alert.get("resources")).get(0);

        assertEquals(resource.get("uid"), "nzyme-node-nzyme-node-01");
        assertEquals(alert.get("s1_classification_id"), 11);
        assertEquals(alert.get("severity_id"), SentinelOneAction.MEDIUM);
    }

    @Test
    public void testOnlyThrottlingAndServerErrorsAreRetried() {
        assertEquals(UamIngestShipper.classify(202), ACCEPTED);
        assertEquals(UamIngestShipper.classify(429), RETRY);
        assertEquals(UamIngestShipper.classify(503), RETRY);
        assertEquals(UamIngestShipper.classify(400), REJECTED);
        assertEquals(UamIngestShipper.classify(401), REJECTED);
    }

    @Test
    public void testBodyIsGzip() throws Exception {
        byte[] compressed = UamIngestShipper.gzip("{\"a\":1}".getBytes());
        try (GZIPInputStream in = new GZIPInputStream(new ByteArrayInputStream(compressed))) {
            assertEquals(new String(in.readAllBytes()), "{\"a\":1}");
        }
    }

}
