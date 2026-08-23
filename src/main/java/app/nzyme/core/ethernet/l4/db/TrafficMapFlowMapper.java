package app.nzyme.core.ethernet.l4.db;

import org.jdbi.v3.core.mapper.RowMapper;
import org.jdbi.v3.core.statement.StatementContext;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.UUID;

public class TrafficMapFlowMapper implements RowMapper<TrafficMapFlow> {

    @Override
    public TrafficMapFlow map(ResultSet rs, StatementContext ctx) throws SQLException {
        UUID siteId = rs.getString("site_id") == null
                ? null : UUID.fromString(rs.getString("site_id"));

        Double siteLatitude = rs.getObject("site_latitude") == null
                ? null : rs.getDouble("site_latitude");
        Double siteLongitude = rs.getObject("site_longitude") == null
                ? null : rs.getDouble("site_longitude");
        Double latitude = rs.getObject("latitude") == null
                ? null : rs.getDouble("latitude");
        Double longitude = rs.getObject("longitude") == null
                ? null : rs.getDouble("longitude");
        Integer asnNumber = rs.getObject("asn_number") == null
                ? null : rs.getInt("asn_number");

        return TrafficMapFlow.create(
                siteId,
                rs.getString("site_name"),
                siteLatitude,
                siteLongitude,
                rs.getString("direction"),
                rs.getString("country_code"),
                rs.getString("city"),
                latitude,
                longitude,
                asnNumber,
                rs.getString("asn_name"),
                rs.getString("asn_domain"),
                rs.getLong("bytes"),
                rs.getLong("bytes_out"),
                rs.getLong("bytes_in"),
                rs.getLong("sessions")
        );
    }

}
