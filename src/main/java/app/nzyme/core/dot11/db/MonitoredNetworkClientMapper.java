package app.nzyme.core.dot11.db;

import org.jdbi.v3.core.mapper.RowMapper;
import org.jdbi.v3.core.statement.StatementContext;
import org.joda.time.DateTime;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.UUID;

public class MonitoredNetworkClientMapper implements RowMapper<MonitoredNetworkClient> {

    @Override
    public MonitoredNetworkClient map(ResultSet rs, StatementContext ctx) throws SQLException {
        Float signalStrength = rs.getObject("signal_strength_average") == null
                ? null : rs.getFloat("signal_strength_average");

        return MonitoredNetworkClient.create(
                UUID.fromString(rs.getString("monitored_network_id")),
                rs.getString("ssid"),
                rs.getString("bssid"),
                rs.getString("client_mac"),
                rs.getBoolean("expected_bssid"),
                rs.getString("client_name"),
                rs.getString("client_hostname"),
                rs.getString("client_ip_address"),
                rs.getString("bssid_name"),
                signalStrength,
                new DateTime(rs.getTimestamp("last_seen"))
        );
    }

}
