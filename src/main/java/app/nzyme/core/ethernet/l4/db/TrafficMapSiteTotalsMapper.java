package app.nzyme.core.ethernet.l4.db;

import org.jdbi.v3.core.mapper.RowMapper;
import org.jdbi.v3.core.statement.StatementContext;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.UUID;

public class TrafficMapSiteTotalsMapper implements RowMapper<TrafficMapSiteTotals> {

    @Override
    public TrafficMapSiteTotals map(ResultSet rs, StatementContext ctx) throws SQLException {
        UUID siteId = rs.getString("site_id") == null
                ? null : UUID.fromString(rs.getString("site_id"));

        Double siteLatitude = rs.getObject("site_latitude") == null
                ? null : rs.getDouble("site_latitude");
        Double siteLongitude = rs.getObject("site_longitude") == null
                ? null : rs.getDouble("site_longitude");

        return TrafficMapSiteTotals.create(
                siteId,
                rs.getString("site_name"),
                siteLatitude,
                siteLongitude,
                rs.getLong("tap_count"),
                rs.getLong("internal_bytes"),
                rs.getLong("internal_sessions")
        );
    }

}
