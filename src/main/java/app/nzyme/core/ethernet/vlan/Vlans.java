package app.nzyme.core.ethernet.vlan;

import app.nzyme.core.ethernet.Ethernet;
import app.nzyme.core.ethernet.vlan.db.VlanSummary;
import app.nzyme.core.util.TimeRange;

import java.util.Collections;
import java.util.List;
import java.util.UUID;

/**
 * What is on each VLAN.
 *
 * A session carries the VLAN of the frames the tap observed for it. Traffic
 * that a router moves between VLANs is seen once on each side, as two sessions
 * with different endpoints, so a routed conversation contributes to both VLANs
 * rather than being labelled as crossing between them. Nothing here claims to
 * identify inter-VLAN routing: that needs a per-direction tag the wire does
 * not give us from a single observation point.
 */
public class Vlans {

    private final Ethernet ethernet;

    public Vlans(Ethernet ethernet) {
        this.ethernet = ethernet;
    }

    public List<VlanSummary> getSummaries(TimeRange timeRange, List<UUID> taps) {
        if (taps.isEmpty()) {
            return Collections.emptyList();
        }

        return ethernet.getNzyme().getDatabase().withHandle(handle ->
                handle.createQuery("SELECT vlan_id, COUNT(*) AS session_count, " +
                                "SUM(COALESCE(bytes_rx_count, 0) + COALESCE(bytes_tx_count, 0)) " +
                                "AS bytes_total, " +
                                "COUNT(DISTINCT source_address) " +
                                "FILTER (WHERE source_address_is_site_local) AS internal_addresses, " +
                                "COUNT(DISTINCT destination_address) " +
                                "FILTER (WHERE NOT destination_address_is_site_local " +
                                "AND NOT destination_address_is_multicast) AS external_destinations, " +
                                "MIN(start_time) AS first_seen, " +
                                "MAX(most_recent_segment_time) AS last_seen " +
                                "FROM l4_sessions " +
                                "WHERE most_recent_segment_time >= :tr_from " +
                                "AND most_recent_segment_time <= :tr_to " +
                                "AND tap_uuid IN (<taps>) " +
                                "GROUP BY vlan_id " +
                                "ORDER BY bytes_total DESC")
                        .bind("tr_from", timeRange.from())
                        .bind("tr_to", timeRange.to())
                        .bindList("taps", taps)
                        .mapTo(VlanSummary.class)
                        .list()
        );
    }

}
