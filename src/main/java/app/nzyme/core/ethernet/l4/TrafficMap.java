package app.nzyme.core.ethernet.l4;

import app.nzyme.core.ethernet.Ethernet;
import app.nzyme.core.ethernet.l4.db.TrafficMapFlow;
import app.nzyme.core.ethernet.l4.db.TrafficMapSiteTotals;
import app.nzyme.core.util.TimeRange;

import java.util.Collections;
import java.util.List;
import java.util.UUID;

/**
 * Country-resolution traffic aggregation.
 *
 * `l4_sessions` is the largest table in the schema, so nothing here returns
 * sessions: flows are collapsed server-side to one row per (site, country,
 * autonomous system).
 *
 * Two things decide where a row lands on the map:
 *
 *  - The external endpoint carries its own coordinates, written at ingest by
 *    the GeoIP lookup. Those are country centroids, so every flow to a given
 *    country stacks on one point. That is the resolution the data has.
 *
 *  - The internal endpoint has none — GeoIP cannot resolve RFC1918 — and is
 *    placed at the site whose tap observed the flow. The tap is the only
 *    thing in the system that knows where a private address physically is.
 *    A tap without a configured location falls back to its own coordinates.
 *
 * Flows where both ends are private never leave the site and have no country;
 * they are reported separately by {@link #getSiteTotals}.
 *
 * Note that IPv6 is not captured at the tap, so none of this covers it.
 */
public class TrafficMap {

    private final Ethernet ethernet;

    public TrafficMap(Ethernet ethernet) {
        this.ethernet = ethernet;
    }

    /** Resolves each tap to the site it belongs to, with a fallback to the tap itself. */
    private static final String SITES_CTE =
            "WITH sites AS (" +
                    "SELECT t.uuid AS tap_uuid, l.uuid AS site_id, " +
                    "COALESCE(l.name, t.name) AS site_name, " +
                    "COALESCE(l.latitude, t.latitude) AS site_latitude, " +
                    "COALESCE(l.longitude, t.longitude) AS site_longitude " +
                    "FROM taps t " +
                    "LEFT JOIN auth_tenants_locations l ON l.uuid = t.location_uuid" +
                    ") ";

    /**
     * Flows between sites and countries, largest first.
     *
     * Whichever end is public supplies the country. Direction is kept rather
     * than collapsed, so egress and ingress to the same country stay separate
     * rows — a site that pushes a gigabyte somewhere and a site that pulls one
     * from the same place are not the same finding.
     */
    public List<TrafficMapFlow> getFlows(TimeRange timeRange, List<UUID> taps, int limit) {
        if (taps.isEmpty()) {
            return Collections.emptyList();
        }

        return ethernet.getNzyme().getDatabase().withHandle(handle ->
                handle.createQuery(SITES_CTE +
                                "SELECT s.site_id, s.site_name, s.site_latitude, s.site_longitude, " +
                                "f.direction, f.country_code, f.city, " +
                                "MIN(f.latitude) AS latitude, MIN(f.longitude) AS longitude, " +
                                "f.asn_number, MIN(f.asn_name) AS asn_name, MIN(f.asn_domain) AS asn_domain, " +
                                "SUM(f.bytes) AS bytes, SUM(f.bytes_out) AS bytes_out, " +
                                "SUM(f.bytes_in) AS bytes_in, COUNT(*) AS sessions " +
                                "FROM (" +
                                    // Internal endpoint talking out.
                                    "SELECT tap_uuid, 'EGRESS' AS direction, " +
                                    "destination_address_geo_country_code AS country_code, " +
                                    "destination_address_geo_city AS city, " +
                                    "destination_address_geo_latitude AS latitude, " +
                                    "destination_address_geo_longitude AS longitude, " +
                                    "destination_address_geo_asn_number AS asn_number, " +
                                    "destination_address_geo_asn_name AS asn_name, " +
                                    "destination_address_geo_asn_domain AS asn_domain, " +
                                    "COALESCE(bytes_rx_count, 0) + COALESCE(bytes_tx_count, 0) AS bytes, " +
                                    /*
                                     * tx is client-to-server and rx is server-to-client, where the
                                     * client is the session source. The source is inside here, so
                                     * tx is what left the network and rx is what came back. Summing
                                     * both into one bucket would count a download as egress.
                                     */
                                    "COALESCE(bytes_tx_count, 0) AS bytes_out, " +
                                    "COALESCE(bytes_rx_count, 0) AS bytes_in " +
                                    "FROM l4_sessions " +
                                    "WHERE most_recent_segment_time >= :tr_from " +
                                    "AND most_recent_segment_time <= :tr_to " +
                                    "AND tap_uuid IN (<taps>) " +
                                    "AND source_address_is_site_local = true " +
                                    "AND destination_address_is_site_local = false " +
                                    "AND destination_address_is_multicast = false " +
                                    "AND destination_address_geo_country_code IS NOT NULL " +
                                "UNION ALL " +
                                    // Something outside talking in.
                                    "SELECT tap_uuid, 'INGRESS' AS direction, " +
                                    "source_address_geo_country_code AS country_code, " +
                                    "source_address_geo_city AS city, " +
                                    "source_address_geo_latitude AS latitude, " +
                                    "source_address_geo_longitude AS longitude, " +
                                    "source_address_geo_asn_number AS asn_number, " +
                                    "source_address_geo_asn_name AS asn_name, " +
                                    "source_address_geo_asn_domain AS asn_domain, " +
                                    "COALESCE(bytes_rx_count, 0) + COALESCE(bytes_tx_count, 0) AS bytes, " +
                                    // Source is outside here, so the roles are reversed.
                                    "COALESCE(bytes_rx_count, 0) AS bytes_out, " +
                                    "COALESCE(bytes_tx_count, 0) AS bytes_in " +
                                    "FROM l4_sessions " +
                                    "WHERE most_recent_segment_time >= :tr_from " +
                                    "AND most_recent_segment_time <= :tr_to " +
                                    "AND tap_uuid IN (<taps>) " +
                                    "AND destination_address_is_site_local = true " +
                                    "AND source_address_is_site_local = false " +
                                    "AND source_address_is_multicast = false " +
                                    "AND source_address_geo_country_code IS NOT NULL" +
                                ") f " +
                                "JOIN sites s ON s.tap_uuid = f.tap_uuid " +
                                "GROUP BY s.site_id, s.site_name, s.site_latitude, s.site_longitude, " +
                                "f.direction, f.country_code, f.city, f.asn_number " +
                                "ORDER BY bytes DESC LIMIT :limit")
                        .bind("tr_from", timeRange.from())
                        .bind("tr_to", timeRange.to())
                        .bind("limit", limit)
                        .bindList("taps", taps)
                        .mapTo(TrafficMapFlow.class)
                        .list()
        );
    }

    /**
     * Per-site totals for traffic that stayed inside — both endpoints private.
     * Multicast is excluded; it would otherwise dominate the figure without
     * describing anything anyone sent on purpose.
     */
    public List<TrafficMapSiteTotals> getSiteTotals(TimeRange timeRange, List<UUID> taps) {
        if (taps.isEmpty()) {
            return Collections.emptyList();
        }

        return ethernet.getNzyme().getDatabase().withHandle(handle ->
                handle.createQuery(SITES_CTE +
                                "SELECT s.site_id, s.site_name, s.site_latitude, s.site_longitude, " +
                                "COUNT(DISTINCT s.tap_uuid) AS tap_count, " +
                                "COALESCE(SUM(COALESCE(x.bytes_rx_count, 0) + COALESCE(x.bytes_tx_count, 0)), 0) AS internal_bytes, " +
                                "COUNT(x.id) AS internal_sessions " +
                                "FROM sites s " +
                                "LEFT JOIN l4_sessions x ON x.tap_uuid = s.tap_uuid " +
                                "AND x.most_recent_segment_time >= :tr_from " +
                                "AND x.most_recent_segment_time <= :tr_to " +
                                "AND x.source_address_is_site_local = true " +
                                "AND x.destination_address_is_site_local = true " +
                                "AND x.destination_address_is_multicast = false " +
                                "WHERE s.tap_uuid IN (<taps>) " +
                                "GROUP BY s.site_id, s.site_name, s.site_latitude, s.site_longitude " +
                                "ORDER BY internal_bytes DESC")
                        .bind("tr_from", timeRange.from())
                        .bind("tr_to", timeRange.to())
                        .bindList("taps", taps)
                        .mapTo(TrafficMapSiteTotals.class)
                        .list()
        );
    }

}
