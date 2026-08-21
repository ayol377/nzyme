package app.nzyme.core.rest.responses.ethernet.l4.trafficmap;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;
import org.joda.time.DateTime;

import java.util.List;

/** The whole traffic map for one time range and tap selection. */
@AutoValue
public abstract class TrafficMapResponse {

    @JsonProperty("generated_at")
    public abstract DateTime generatedAt();

    @JsonProperty("sites")
    public abstract List<TrafficMapSiteDetailsResponse> sites();

    @JsonProperty("flows")
    public abstract List<TrafficMapFlowDetailsResponse> flows();

    @JsonProperty("countries")
    public abstract List<TrafficMapCountryDetailsResponse> countries();

    @JsonProperty("asns")
    public abstract List<TrafficMapAsnDetailsResponse> asns();

    @JsonProperty("totals")
    public abstract TrafficMapTotalsResponse totals();

    public static TrafficMapResponse create(DateTime generatedAt, List<TrafficMapSiteDetailsResponse> sites, List<TrafficMapFlowDetailsResponse> flows, List<TrafficMapCountryDetailsResponse> countries, List<TrafficMapAsnDetailsResponse> asns, TrafficMapTotalsResponse totals) {
        return builder()
                .generatedAt(generatedAt)
                .sites(sites)
                .flows(flows)
                .countries(countries)
                .asns(asns)
                .totals(totals)
                .build();
    }

    public static Builder builder() {
        return new AutoValue_TrafficMapResponse.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder generatedAt(DateTime generatedAt);

        public abstract Builder sites(List<TrafficMapSiteDetailsResponse> sites);

        public abstract Builder flows(List<TrafficMapFlowDetailsResponse> flows);

        public abstract Builder countries(List<TrafficMapCountryDetailsResponse> countries);

        public abstract Builder asns(List<TrafficMapAsnDetailsResponse> asns);

        public abstract Builder totals(TrafficMapTotalsResponse totals);

        public abstract TrafficMapResponse build();
    }

}
