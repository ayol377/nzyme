package app.nzyme.core.publicdashboards.db;

import org.jdbi.v3.core.mapper.RowMapper;
import org.jdbi.v3.core.statement.StatementContext;
import org.joda.time.DateTime;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.UUID;

public class PublicDashboardShareMapper implements RowMapper<PublicDashboardShare> {

    @Override
    public PublicDashboardShare map(ResultSet rs, StatementContext ctx) throws SQLException {
        return PublicDashboardShare.create(
                rs.getLong("id"),
                UUID.fromString(rs.getString("uuid")),
                rs.getString("share_token"),
                UUID.fromString(rs.getString("organization_id")),
                UUID.fromString(rs.getString("tenant_id")),
                rs.getString("dashboard_type"),
                rs.getString("title"),
                rs.getString("subtitle"),
                rs.getString("tap_uuids"),
                rs.getBoolean("include_identities"),
                rs.getBoolean("enabled"),
                rs.getTimestamp("expires_at") == null ? null : new DateTime(rs.getTimestamp("expires_at")),
                rs.getTimestamp("last_accessed_at") == null ? null : new DateTime(rs.getTimestamp("last_accessed_at")),
                rs.getString("created_by") == null ? null : UUID.fromString(rs.getString("created_by")),
                new DateTime(rs.getTimestamp("created_at")),
                new DateTime(rs.getTimestamp("updated_at"))
        );
    }

}
