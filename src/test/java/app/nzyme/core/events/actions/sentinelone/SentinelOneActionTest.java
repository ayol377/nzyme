package app.nzyme.core.events.actions.sentinelone;

import app.nzyme.core.detection.alerts.DetectionType;
import app.nzyme.core.events.types.DetectionEvent;
import org.joda.time.DateTime;
import org.testng.annotations.Test;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static app.nzyme.core.events.actions.sentinelone.DataLakeShipper.Outcome.*;
import static org.testng.Assert.*;

public class SentinelOneActionTest {

    @Test
    public void testIngestUrlOnlyAcceptsHttpsSentinelOneHosts() {
        assertEquals(SentinelOneActionConfiguration.normalizeIngestUrl(" https://XDR.ap1.sentinelone.net/ "),
                Optional.of("https://xdr.ap1.sentinelone.net"));

        for (String url : new String[]{
                null, "", "http://xdr.ap1.sentinelone.net", "https://example.com",
                "https://xdr.ap1.sentinelone.net.example.com", "https://sentinelone.net.example.com",
                "https://xdr.ap1.sentinelone.net/api/addEvents", "https://user:pw@xdr.ap1.sentinelone.net",
                "https://xdr.ap1.sentinelone.net?x=1", "not a url"}) {
            assertTrue(SentinelOneActionConfiguration.normalizeIngestUrl(url).isEmpty(), String.valueOf(url));
        }
    }

    @Test
    public void testDetectionBecomesOcsfDetectionFinding() {
        UUID alertId = UUID.randomUUID();
        DateTime at = new DateTime(1_760_000_000_000L);
        DetectionEvent event = DetectionEvent.create(alertId, DetectionType.DOT11_MONITOR_BSSID, "Unexpected BSSID.",
                Map.of("bssid", "aa:bb:cc:dd:ee:ff", "client_mac", "11:22:33:44:55:66", "ssid", "corp"), null, "Unknown", at);

        int severity = SentinelOneAction.severityOf(event.detectionType());
        Map<String, Object> attrs = SentinelOneAction.detectionFinding(event, severity, "2.0.0");

        assertEquals(attrs.get("class_uid"), 2004);
        assertEquals(attrs.get("type_uid"), 200401);
        assertEquals(attrs.get("severity_id"), SentinelOneAction.HIGH);
        assertEquals(attrs.get("severity"), "High");
        assertEquals(attrs.get("time"), at.getMillis());
        assertEquals(attrs.get("finding_info.uid"), alertId.toString());
        assertEquals(attrs.get("finding_info.analytic.name"), "DOT11_MONITOR_BSSID");
        assertEquals(attrs.get("dataSource.name"), "nzyme");
        // A client is the device the finding is about when there is one.
        assertEquals(attrs.get("device.mac"), "11:22:33:44:55:66");
        assertEquals(attrs.get("unmapped.bssid"), "aa:bb:cc:dd:ee:ff");
        assertEquals(attrs.get("unmapped.ssid"), "corp");
        attrs.values().forEach(v -> assertFalse(v instanceof Map, "attrs must stay flat"));
    }

    @Test
    public void testUnlistedDetectionTypesAreMedium() {
        assertEquals(SentinelOneAction.severityOf(DetectionType.DOT11_UNAPPROVED_SSID), SentinelOneAction.MEDIUM);
        assertEquals(SentinelOneAction.dataSetSeverity(SentinelOneAction.MEDIUM), 4);
        assertEquals(SentinelOneAction.dataSetSeverity(SentinelOneAction.INFORMATIONAL), 3);
    }

    @Test
    public void testOnlySuccessIsAcceptedAndOnlyServerTroubleIsRetried() {
        assertEquals(DataLakeShipper.classify(200, "success"), ACCEPTED);
        assertEquals(DataLakeShipper.classify(200, "error/server/backoff"), RETRY);
        assertEquals(DataLakeShipper.classify(429, null), RETRY);
        assertEquals(DataLakeShipper.classify(503, null), RETRY);
        assertEquals(DataLakeShipper.classify(200, null), REJECTED);
        assertEquals(DataLakeShipper.classify(200, "error/client/badParam"), REJECTED);
        assertEquals(DataLakeShipper.classify(401, null), REJECTED);
    }

    @Test
    public void testSessionTimestampsStrictlyIncrease() {
        DataLakeShipper.Session session = new DataLakeShipper.Session("s");
        assertEquals(session.next(100), 100);
        assertEquals(session.next(100), 101);
        assertEquals(session.next(50), 102);
        assertEquals(session.next(500), 500);
    }

}
