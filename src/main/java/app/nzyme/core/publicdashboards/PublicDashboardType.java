package app.nzyme.core.publicdashboards;

/** Which board a share renders. */
public enum PublicDashboardType {

    OVERVIEW,
    WIFI,
    TRAFFIC_MAP;

    public static PublicDashboardType fromString(String value) {
        try {
            return valueOf(value.toUpperCase());
        } catch (Exception e) {
            return null;
        }
    }

}
