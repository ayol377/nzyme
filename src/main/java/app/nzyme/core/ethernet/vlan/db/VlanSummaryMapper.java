package app.nzyme.core.ethernet.vlan.db;

import org.jdbi.v3.core.mapper.RowMapper;
import org.jdbi.v3.core.statement.StatementContext;
import org.joda.time.DateTime;

import java.sql.ResultSet;
import java.sql.SQLException;

public class VlanSummaryMapper implements RowMapper<VlanSummary> {

    @Override
    public VlanSummary map(ResultSet rs, StatementContext ctx) throws SQLException {
        // getInt reports SQL NULL as 0, and 0 is a legal VLAN ID.
        Integer vlanId = rs.getObject("vlan_id", Integer.class);

        return VlanSummary.create(
                vlanId,
                rs.getLong("session_count"),
                rs.getLong("bytes_total"),
                rs.getLong("internal_addresses"),
                rs.getLong("external_destinations"),
                new DateTime(rs.getTimestamp("first_seen")),
                new DateTime(rs.getTimestamp("last_seen"))
        );
    }

}
