package app.nzyme.core.rest.responses.dot11.monitoring.clients;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.google.auto.value.AutoValue;

import java.util.List;

/** Per-network totals and the client rows behind them. */
@AutoValue
public abstract class MonitoredNetworkClientsResponse {

    @JsonProperty("networks")
    public abstract List<MonitoredNetworkClientCountResponse> networks();

    @JsonProperty("total_clients")
    public abstract long totalClients();

    @JsonProperty("total_unexpected_clients")
    public abstract long totalUnexpectedClients();

    @JsonProperty("client_rows_total")
    public abstract long clientRowsTotal();

    @JsonProperty("clients")
    public abstract List<MonitoredNetworkClientDetailsResponse> clients();

    public static MonitoredNetworkClientsResponse create(List<MonitoredNetworkClientCountResponse> networks, long totalClients, long totalUnexpectedClients, long clientRowsTotal, List<MonitoredNetworkClientDetailsResponse> clients) {
        return builder()
                .networks(networks)
                .totalClients(totalClients)
                .totalUnexpectedClients(totalUnexpectedClients)
                .clientRowsTotal(clientRowsTotal)
                .clients(clients)
                .build();
    }

    public static Builder builder() {
        return new AutoValue_MonitoredNetworkClientsResponse.Builder();
    }

    @AutoValue.Builder
    public abstract static class Builder {
        public abstract Builder networks(List<MonitoredNetworkClientCountResponse> networks);

        public abstract Builder totalClients(long totalClients);

        public abstract Builder totalUnexpectedClients(long totalUnexpectedClients);

        public abstract Builder clientRowsTotal(long clientRowsTotal);

        public abstract Builder clients(List<MonitoredNetworkClientDetailsResponse> clients);

        public abstract MonitoredNetworkClientsResponse build();
    }

}
