package app.nzyme.core.events.types;

import app.nzyme.core.detection.alerts.DetectionType;
import com.google.auto.value.AutoValue;
import org.joda.time.DateTime;

import java.util.Map;
import java.util.UUID;

@AutoValue
public abstract class DetectionEvent {

    public abstract UUID alertId();
    public abstract DetectionType detectionType();
    public abstract String details();

    /**
     * The alert's attributes — BSSID, channel, tap and so on.
     *
     * These are written to detection_alert_attributes at the same time, but
     * actions only ever received `details`, a human sentence. Carrying them
     * here is what lets a downstream SIEM pivot on a field instead of parsing
     * prose.
     */
    public abstract Map<String, String> attributes();

    public abstract DateTime timestamp();

    public static DetectionEvent create(UUID alertId, DetectionType detectionType, String details, Map<String, String> attributes, DateTime timestamp) {
        return builder()
                .alertId(alertId)
                .detectionType(detectionType)
                .details(details)
                .attributes(attributes)
                .timestamp(timestamp)
                .build();
    }

    public static Builder builder() {
        return new AutoValue_DetectionEvent.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder alertId(UUID alertId);

        public abstract Builder detectionType(DetectionType detectionType);

        public abstract Builder details(String details);

        public abstract Builder attributes(Map<String, String> attributes);

        public abstract Builder timestamp(DateTime timestamp);

        public abstract DetectionEvent build();
    }
}
