package app.nzyme.core.publicdashboards;

import app.nzyme.core.security.authentication.ApiKeys;
import org.testng.annotations.Test;

import java.util.HashSet;
import java.util.Set;

import static org.testng.Assert.*;

public class DashboardDisplayKeysTest {

    @Test
    public void testDisplayKeysAreLongRandomAndPrefixed() {
        Set<String> seen = new HashSet<>();

        for (int i = 0; i < 100; i++) {
            String key = PublicDashboards.generateDisplayKey();

            assertTrue(key.startsWith("nzd_"), key);
            assertEquals(key.length(), "nzd_".length() + 43, key); // 32 bytes, base64url without padding
            assertTrue(key.substring(4).matches("[A-Za-z0-9_-]+"), key);
            assertTrue(seen.add(key), "keys must not repeat");
        }
    }

    @Test
    public void testOnlyDisplayKeysAreDisplayKeys() {
        assertTrue(PublicDashboards.isDisplayKey(PublicDashboards.generateDisplayKey()));

        // A user API key, a session ID, a bare prefix and nothing at all are never display keys.
        assertFalse(PublicDashboards.isDisplayKey(ApiKeys.generate()));
        assertFalse(PublicDashboards.isDisplayKey("2f1c0f6e-session-id"));
        assertFalse(PublicDashboards.isDisplayKey("nzd_"));
        assertFalse(PublicDashboards.isDisplayKey(null));

        // And a display key is never taken for a user API key by the REST authentication filter.
        assertFalse(ApiKeys.isApiKey(PublicDashboards.generateDisplayKey()));
    }

}
