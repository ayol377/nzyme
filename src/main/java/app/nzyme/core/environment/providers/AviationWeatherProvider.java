package app.nzyme.core.environment.providers;

import app.nzyme.core.environment.dto.EnvironmentCondition;
import app.nzyme.core.environment.dto.EnvironmentData;
import com.google.common.collect.Lists;
import okhttp3.HttpUrl;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.util.Optional;
import java.util.concurrent.TimeUnit;

/**
 * Weather for any location on earth, from NOAA's aviation weather service.
 *
 * nzyme Connect only serves environment data for the United States, which
 * makes the entire feature useless everywhere else. This reads METARs
 * directly instead. The service is a US Government work and therefore public
 * domain, needs no API key, and publishes observations from ICAO stations
 * worldwide rather than only domestic ones.
 *
 * The trade is that these are airport observations. A site far from an
 * airfield gets the nearest airfield's weather, which is honest for
 * temperature and wind and less so for anything hyper-local.
 *
 * Severe weather alerts are not available here. Those come from the US
 * National Weather Service and have no global equivalent, so a location
 * served by this provider reports no alerts rather than pretending to.
 */
public class AviationWeatherProvider {

    private static final Logger LOG = LogManager.getLogger(AviationWeatherProvider.class);

    private static final String API = "https://aviationweather.gov/api/data/metar";

    /*
     * Half-width of the search box, in degrees. Roughly 165 km at the equator
     * and less toward the poles. Wide enough to find a station almost
     * anywhere populated, narrow enough that the nearest hit is still
     * plausibly the same weather.
     */
    private static final double SEARCH_DEGREES = 1.5;

    /** METAR reports knots; the rest of nzyme works in km/h. */
    private static final double KNOTS_TO_KMH = 1.852;

    /** METAR visibility is in statute miles. */
    private static final double MILES_TO_METERS = 1609.34;

    /** What the interface already treats as unrestricted. */
    private static final int UNLIMITED_VISIBILITY_METERS = 16000;

    private final OkHttpClient client;
    private final ObjectMapper om;

    public AviationWeatherProvider() {
        this.client = new OkHttpClient.Builder()
                .connectTimeout(15, TimeUnit.SECONDS)
                .readTimeout(30, TimeUnit.SECONDS)
                .followRedirects(true)
                .build();
        this.om = new ObjectMapper();
    }

    public Optional<EnvironmentData> fetch(double latitude, double longitude) {
        HttpUrl url = HttpUrl.get(API).newBuilder()
                .addQueryParameter("bbox", String.format("%.4f,%.4f,%.4f,%.4f",
                        latitude - SEARCH_DEGREES, longitude - SEARCH_DEGREES,
                        latitude + SEARCH_DEGREES, longitude + SEARCH_DEGREES))
                .addQueryParameter("format", "json")
                .build();

        try {
            Response response = client.newCall(new Request.Builder()
                    .get()
                    .url(url)
                    .addHeader("User-Agent", "nzyme-node")
                    .build()).execute();

            try (response) {
                if (!response.isSuccessful() || response.body() == null) {
                    LOG.warn("Aviation weather returned HTTP {} for [{},{}].",
                            response.code(), latitude, longitude);
                    return Optional.empty();
                }

                JsonNode stations = om.readTree(response.body().string());

                if (!stations.isArray() || stations.isEmpty()) {
                    // Nothing reporting nearby. Not an error: much of the ocean has no station.
                    return Optional.empty();
                }

                JsonNode nearest = null;
                double nearestDistance = Double.MAX_VALUE;

                for (JsonNode station : stations) {
                    if (!station.has("lat") || !station.has("lon")) {
                        continue;
                    }

                    double distance = squaredDistance(latitude, longitude,
                            station.get("lat").asDouble(), station.get("lon").asDouble());

                    if (distance < nearestDistance) {
                        nearestDistance = distance;
                        nearest = station;
                    }
                }

                return nearest == null ? Optional.empty() : Optional.of(toEnvironmentData(nearest));
            }
        } catch (Exception e) {
            LOG.warn("Could not load aviation weather for [{},{}].", latitude, longitude, e);
            return Optional.empty();
        }
    }

    /*
     * Comparing squared degrees is enough to rank candidates inside a box this
     * small, and avoids a great-circle calculation for a value never shown.
     */
    private static double squaredDistance(double lat1, double lon1, double lat2, double lon2) {
        double dLat = lat1 - lat2;
        double dLon = lon1 - lon2;
        return (dLat * dLat) + (dLon * dLon);
    }

    private EnvironmentData toEnvironmentData(JsonNode s) {
        return EnvironmentData.create(
                text(s, "icaoId"),
                text(s, "rawOb"),
                condition(s),
                integer(s, "temp"),
                integer(s, "wdir"),
                scaled(s, "wspd", KNOTS_TO_KMH),
                scaled(s, "wgst", KNOTS_TO_KMH),
                visibility(s),
                Lists.newArrayList()
        );
    }

    /**
     * A short description of what it is doing outside, and how much it matters.
     *
     * Severity mirrors the scale the rest of the environment code already uses,
     * where anything at or above MIN_ALERT_SEVERITY is worth surfacing. Present
     * weather beats cloud cover: rain under a broken sky is rain.
     */
    private EnvironmentCondition condition(JsonNode s) {
        String weather = text(s, "wxString");

        if (weather != null && !weather.isBlank()) {
            String w = weather.toUpperCase();

            if (w.contains("TS")) return EnvironmentCondition.create("Thunderstorms", 4);
            if (w.contains("GR")) return EnvironmentCondition.create("Hail", 4);
            if (w.contains("SN")) return EnvironmentCondition.create("Snow", 3);
            if (w.contains("FZ")) return EnvironmentCondition.create("Freezing precipitation", 4);
            if (w.contains("RA")) return EnvironmentCondition.create("Rain", 2);
            if (w.contains("DZ")) return EnvironmentCondition.create("Drizzle", 1);
            if (w.contains("FG")) return EnvironmentCondition.create("Fog", 3);
            if (w.contains("BR") || w.contains("HZ")) return EnvironmentCondition.create("Haze", 1);
            if (w.contains("DU") || w.contains("SA")) return EnvironmentCondition.create("Dust", 3);
        }

        String cover = text(s, "cover");
        if (cover == null) {
            return EnvironmentCondition.create("Unknown", 0);
        }

        return switch (cover.toUpperCase()) {
            case "CLR", "SKC", "CAVOK" -> EnvironmentCondition.create("Clear", 0);
            case "FEW" -> EnvironmentCondition.create("Mostly clear", 0);
            case "SCT" -> EnvironmentCondition.create("Partly cloudy", 0);
            case "BKN" -> EnvironmentCondition.create("Mostly cloudy", 1);
            case "OVC" -> EnvironmentCondition.create("Overcast", 1);
            case "OVX" -> EnvironmentCondition.create("Obscured", 3);
            default -> EnvironmentCondition.create("Unknown", 0);
        };
    }

    /**
     * Visibility, in metres.
     *
     * The field is a string because METAR reports things like "6+" for
     * unlimited and "1 1/2" for fractions, neither of which is a number.
     */
    private Integer visibility(JsonNode s) {
        String raw = text(s, "visib");
        if (raw == null || raw.isBlank()) {
            return null;
        }

        String value = raw.trim();

        /*
         * "6+" and "10+" mean at least that far, not exactly that far. Taking
         * the number at face value would report 9.7 km for a station whose
         * METAR says 9999 — unlimited — and the UI would describe clear air as
         * restricted. Unlimited is reported at the threshold the UI treats as
         * full visibility.
         */
        if (value.endsWith("+")) {
            return UNLIMITED_VISIBILITY_METERS;
        }

        try {
            double miles;
            if (value.contains(" ")) {
                // "1 1/2" — whole part plus a fraction.
                String[] parts = value.split(" ");
                miles = Double.parseDouble(parts[0]) + fraction(parts[1]);
            } else if (value.contains("/")) {
                miles = fraction(value);
            } else {
                miles = Double.parseDouble(value);
            }

            return (int) Math.round(miles * MILES_TO_METERS);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static double fraction(String value) {
        String[] parts = value.split("/");
        if (parts.length != 2) {
            throw new NumberFormatException("Not a fraction: " + value);
        }
        return Double.parseDouble(parts[0]) / Double.parseDouble(parts[1]);
    }

    private static String text(JsonNode node, String field) {
        JsonNode v = node.get(field);
        return v == null || v.isNull() ? null : v.asString();
    }

    private static Integer integer(JsonNode node, String field) {
        JsonNode v = node.get(field);
        return v == null || v.isNull() ? null : v.asInt();
    }

    private static Integer scaled(JsonNode node, String field, double factor) {
        JsonNode v = node.get(field);
        return v == null || v.isNull() ? null : (int) Math.round(v.asDouble() * factor);
    }

}
