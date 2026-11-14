package app.nzyme.core.publicdashboards;

import app.nzyme.core.MockNzyme;
import app.nzyme.core.NzymeNode;
import app.nzyme.core.publicdashboards.db.PublicDashboardShare;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

import java.util.List;
import java.util.UUID;

import static org.testng.Assert.*;

public class DashboardDisplaysTest {

    private NzymeNode nzyme;
    private PublicDashboards dashboards;

    private final UUID org = UUID.randomUUID();
    private final UUID tenant = UUID.randomUUID();
    private final UUID otherTenant = UUID.randomUUID();

    @BeforeMethod
    public void setUp() {
        nzyme = new MockNzyme();
        dashboards = nzyme.getPublicDashboards();
        nzyme.getDatabase().useHandle(h -> {
            h.execute("DELETE FROM dashboard_display_shares");
            h.execute("DELETE FROM dashboard_displays");
            h.execute("DELETE FROM public_dashboard_shares");
        });
    }

    private PublicDashboardShare board(UUID tenantId, String title) {
        return dashboards.create(org, tenantId, PublicDashboardType.WIFI, title, null, List.of(), false, null, null);
    }

    @Test
    public void testDisplaySeesOnlyGrantedBoardsOfItsTenant() {
        PublicDashboardShare granted = board(tenant, "Granted");
        PublicDashboardShare notGranted = board(tenant, "Not granted");
        PublicDashboardShare foreign = board(otherTenant, "Other tenant");

        // The resource validates boards against the tenant; force a foreign grant to prove the view check holds anyway.
        PublicDashboards.DisplayWithKey d = dashboards.createDisplay(org, tenant, "NOC wall 1",
                List.of(granted.id(), foreign.id()), null);

        var display = dashboards.findDisplayByKey(d.key()).orElseThrow();
        assertTrue(dashboards.displayMayView(display, granted));
        assertFalse(dashboards.displayMayView(display, notGranted));
        assertFalse(dashboards.displayMayView(display, foreign));
    }

    @Test
    public void testRotatingTheKeyRetiresTheOldOne() {
        PublicDashboards.DisplayWithKey d = dashboards.createDisplay(org, tenant, "NOC wall 1", List.of(), null);

        String newKey = dashboards.rotateDisplayKey(d.display().id());

        assertNotEquals(newKey, d.key());
        assertTrue(dashboards.findDisplayByKey(d.key()).isEmpty());
        assertEquals(dashboards.findDisplayByKey(newKey).orElseThrow().uuid(), d.display().uuid());
    }

    @Test
    public void testUpdateReplacesGrants() {
        PublicDashboardShare first = board(tenant, "First");
        PublicDashboardShare second = board(tenant, "Second");
        PublicDashboards.DisplayWithKey d = dashboards.createDisplay(org, tenant, "NOC wall 1", List.of(first.id()), null);

        dashboards.updateDisplay(d.display().id(), "NOC wall 2", List.of(second.id()));

        var display = dashboards.findDisplayByKey(d.key()).orElseThrow();
        assertEquals(display.name(), "NOC wall 2");
        assertFalse(dashboards.displayMayView(display, first));
        assertTrue(dashboards.displayMayView(display, second));
        assertEquals(dashboards.sharesOfDisplay(display.id()), List.of(second.uuid()));
    }

    @Test
    public void testDeletingDisplayOrBoardRemovesAccess() {
        PublicDashboardShare kept = board(tenant, "Kept");
        PublicDashboardShare deleted = board(tenant, "Deleted");
        PublicDashboards.DisplayWithKey d = dashboards.createDisplay(org, tenant, "NOC wall 1",
                List.of(kept.id(), deleted.id()), null);

        dashboards.delete(deleted.uuid(), org, tenant);
        assertEquals(dashboards.sharesOfDisplay(d.display().id()), List.of(kept.uuid()));

        dashboards.deleteDisplay(d.display().id());
        assertTrue(dashboards.findDisplayByKey(d.key()).isEmpty());
    }

    @Test
    public void testNonDisplayKeysFindNothing() {
        dashboards.createDisplay(org, tenant, "NOC wall 1", List.of(), null);

        assertTrue(dashboards.findDisplayByKey(null).isEmpty());
        assertTrue(dashboards.findDisplayByKey("nzk_not-a-display-key").isEmpty());
        assertTrue(dashboards.findDisplayByKey(PublicDashboards.generateDisplayKey()).isEmpty());
    }

}
