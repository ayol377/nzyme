package app.nzyme.core.dot11.db;

import org.jdbi.v3.core.mapper.RowMapper;
import org.jdbi.v3.core.statement.StatementContext;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.UUID;

public class MonitoredNetworkClientCountMapper implements RowMapper<MonitoredNetworkClientCount> {

    @Override
    public MonitoredNetworkClientCount map(ResultSet rs, StatementContext ctx) throws SQLException {
        return MonitoredNetworkClientCount.create(
                UUID.fromString(rs.getString("monitored_network_id")),
                rs.getString("ssid"),
                rs.getBoolean("enabled"),
                rs.getLong("client_count"),
                rs.getLong("unexpected_client_count"),
                rs.getLong("bssid_count"),
                rs.getLong("unexpected_bssid_count")
        );
    }

}
