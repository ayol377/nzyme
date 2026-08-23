package app.nzyme.core.environment;

import app.nzyme.core.NzymeNode;
import app.nzyme.core.connect.ConnectRegistryKeys;
import app.nzyme.core.detection.alerts.DetectionType;
import app.nzyme.core.environment.dto.EnvironmentData;
import app.nzyme.core.environment.providers.AviationWeatherProvider;
import app.nzyme.core.environment.dto.LocationEnvironmentAlertDetails;
import app.nzyme.core.floorplans.db.TenantLocationEntry;
import app.nzyme.core.security.authentication.db.TenantEntry;
import app.nzyme.plugin.Subsystem;
import com.google.common.collect.Maps;
import com.google.common.hash.Hashing;
import com.google.common.net.HttpHeaders;
import com.google.common.util.concurrent.ThreadFactoryBuilder;
import jakarta.validation.constraints.NotNull;
import net.iakovlev.timeshape.TimeZoneEngine;
import okhttp3.HttpUrl;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.joda.time.DateTime;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.datatype.joda.JodaModule;

import java.nio.charset.StandardCharsets;
import java.time.ZoneId;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.ReentrantLock;


public class EnvironmentService {

    private static final Logger LOG = LogManager.getLogger(EnvironmentService.class);

    public static final int MIN_ALERT_SEVERITY = 3;

    public static int severityOrdinal(@NotNull String severity) {
        return switch (severity) {
            case "Extreme"-> 4;
            case "Severe" -> 3;
            case "Moderate" -> 2;
            case "Minor" -> 1;
            default -> 0;  // Unknown
        };
    }

    private static final int ALERT_FUTURE_WINDOW_HOURS = 12;

    private final NzymeNode nzyme;

    private final ScheduledExecutorService refresher;
    private final ReentrantLock lock = new ReentrantLock();

    // Can be disabled if Connect is not set up or environment data source is not enabled in Connect.
    private boolean isEnabled = false;

    private Map<UUID, EnvironmentData> environmentData;

    private final TimeZoneEngine timeZoneEngine;

    private final AviationWeatherProvider aviationWeather;

    public EnvironmentService(NzymeNode nzyme) {
        this.nzyme = nzyme;

        this.timeZoneEngine = TimeZoneEngine.initialize();
        this.aviationWeather = new AviationWeatherProvider();

        // Reload on configuration change.
        nzyme.getRegistryChangeMonitor()
                .onChange("core", ConnectRegistryKeys.CONNECT_API_KEY.key(), this::reload);
        nzyme.getRegistryChangeMonitor()
                .onChange("core", ConnectRegistryKeys.CONNECT_ENABLED.key(), this::reload);

        // Reload if provided services by Connect change.
        nzyme.getRegistryChangeMonitor()
                .onChange("core", ConnectRegistryKeys.PROVIDED_SERVICES.key(), this::reload);

        // Reload when the operator switches weather source.
        nzyme.getRegistryChangeMonitor()
                .onChange("core", EnvironmentRegistryKeys.ENVIRONMENT_DATA_SOURCE.key(), this::reload);

        refresher = Executors.newSingleThreadScheduledExecutor(
                new ThreadFactoryBuilder()
                        .setDaemon(true)
                        .setNameFormat("environment-refresher-%d")
                        .build()
        );

        refresher.scheduleAtFixedRate(this::reload, 30, 30, TimeUnit.MINUTES);
    }

    private void reload() {
        // Reload with new registry settings.
        initialize();
    }

    public void initialize() {
        // IMPORTANT: This method will also be called on configuration changes and cache invalidations.

        String source = nzyme.getDatabaseCoreRegistry()
                .getValue(EnvironmentRegistryKeys.ENVIRONMENT_DATA_SOURCE.key())
                .orElse(EnvironmentRegistryKeys.ENVIRONMENT_DATA_SOURCE.defaultValue().get());

        boolean useConnect = !EnvironmentRegistryKeys.SOURCE_AVIATION_WEATHER.equalsIgnoreCase(source);
        boolean useAviation = !EnvironmentRegistryKeys.SOURCE_CONNECT.equalsIgnoreCase(source);

        lock.lock();

        try {
            Map<UUID, EnvironmentData> data = Maps.newHashMap();

            if (useConnect && nzyme.getConnect().isEnabled()) {
                try {
                    // Empty means environment data is switched off in Connect for this cluster.
                    fetchEnvironmentFromConnect().ifPresent(data::putAll);
                } catch (Exception e) {
                    LOG.error("Could not download environment data from Connect.", e);
                }
            }

            /*
             * Connect only serves the United States, so on the default setting
             * anything it did not answer for is filled in from METARs. A US
             * location therefore keeps its severe weather alerts and every
             * other location still gets a reading rather than an empty row.
             */
            if (useAviation) {
                fillFromAviationWeather(data);
            }

            this.environmentData = data;
            this.isEnabled = !data.isEmpty();
        } catch (Exception e) {
            LOG.error("Could not load environment data.", e);
            this.isEnabled = false;
        } finally {
            lock.unlock();
        }
    }

    /**
     * Looks up a station for every location that does not already have data.
     *
     * A location the provider cannot serve stays absent rather than being
     * given a reading from far away, so the interface says there is no weather
     * data instead of showing something misleading.
     */
    private void fillFromAviationWeather(Map<UUID, EnvironmentData> data) {
        for (TenantEntry tenant : nzyme.getAuthenticationService().findAllTenantsOfAllOrganizations()) {
            for (TenantLocationEntry location : nzyme.getAuthenticationService()
                    .findAllTenantLocations(tenant.organizationUuid(), tenant.uuid(), Integer.MAX_VALUE, 0)) {

                if (data.containsKey(location.uuid())) {
                    // Connect already answered for this one, and it carries alerts.
                    continue;
                }

                if (location.latitude() == null || location.longitude() == null
                        || location.latitude() == 0.0 || location.longitude() == 0.0) {
                    continue;
                }

                aviationWeather.fetch(location.latitude(), location.longitude())
                        .ifPresent(d -> data.put(location.uuid(), d));
            }
        }
    }

    private Optional<Map<UUID, EnvironmentData>> fetchEnvironmentFromConnect() {
        Map<UUID, EnvironmentData> data = Maps.newHashMap();

        for (TenantEntry tenant : nzyme.getAuthenticationService().findAllTenantsOfAllOrganizations()) {
            for (TenantLocationEntry location : nzyme.getAuthenticationService()
                    .findAllTenantLocations(tenant.organizationUuid(), tenant.uuid(), Integer.MAX_VALUE, 0)) {

                if (location.latitude() == null || location.longitude() == null
                        || location.latitude() == 0.0 || location.longitude() == 0.0) {
                    continue;
                }

                LOG.debug("Loading new environment data from Connect for location [{}].", location.uuid());

                try {
                    OkHttpClient c = new OkHttpClient.Builder()
                            .connectTimeout(60, TimeUnit.SECONDS)
                            .writeTimeout(15, TimeUnit.SECONDS)
                            .readTimeout(5, TimeUnit.MINUTES)
                            .followRedirects(true)
                            .build();

                    HttpUrl url = HttpUrl.get(nzyme.getConnect().getApiUri())
                            .newBuilder()
                            .addPathSegment("data")
                            .addPathSegment("environment")
                            .addPathSegment("location")
                            .addQueryParameter("latitude", String.valueOf(location.latitude()))
                            .addQueryParameter("longitude", String.valueOf(location.longitude()))
                            .build();

                    Response response = c.newCall(new Request.Builder()
                            .addHeader("User-Agent", "nzyme")
                            .get()
                            .url(url)
                            .addHeader(HttpHeaders.AUTHORIZATION, "Bearer " + nzyme.getConnect().getApiKey())
                            .addHeader("Content-Type", "application/json")
                            .addHeader(HttpHeaders.USER_AGENT, "nzyme-node")
                            .build()
                    ).execute();

                    try (response) {
                        if (!response.isSuccessful()) {
                            if (response.code() == 403) {
                                // Environment data disabled in Connect for this cluster.
                                return Optional.empty();
                            }

                            if (response.code() == 400) {
                                // No environmental data available for location.
                                continue;
                            }

                            throw new RuntimeException("Expected HTTP 200 or 403 but got HTTP " + response.code());
                        }

                        LOG.debug("Environment data download from Connect complete.");

                        ObjectMapper om = JsonMapper.builder()
                                .disable(DeserializationFeature.FAIL_ON_IGNORED_PROPERTIES)
                                .disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES)
                                .addModule(new JodaModule())
                                .build();

                        EnvironmentData environment = om.readValue(response.body().bytes(), EnvironmentData.class);
                        data.put(location.uuid(), environment);

                        if (location.environmentalAlertEventingEnabled() && !environment.alerts().isEmpty()) {
                            for (LocationEnvironmentAlertDetails alert : environment.alerts()) {
                                if (alert.severity() != null && severityOrdinal(alert.severity()) < MIN_ALERT_SEVERITY) {
                                    continue;
                                }

                                if (!alertIsCurrentlyRelevant(alert)) {
                                    continue;
                                }

                                String headline = alert.event() == null ? "Unknown Alert Type" : alert.event();
                                String sender = alert.senderName() == null ? "Unknown" : alert.senderName();
                                String severity = alert.severity() == null ? "Unknown" : alert.severity();
                                String urgency = alert.urgency() == null ? "Unknown" : alert.urgency();
                                String certainty = alert.certainty() == null ? "Unknown" : alert.certainty();
                                String effective = alert.effective() == null ? "Unknown" : alert.effective().toString();

                                String alertKey = Hashing.sha256()
                                        .hashString(location.uuid() + headline + alert.effective(), StandardCharsets.UTF_8)
                                        .toString();


                                nzyme.getDetectionAlertService().raiseAlert(
                                        location.organizationId(),
                                        location.tenantId(),
                                        null,
                                        null,
                                        DetectionType.ENVIRONMENTAL_SEVERE_ALERT,
                                        Subsystem.GENERIC,
                                        "Severe environmental/weather monitoring alert received for location \"" + location.name() + "\": " + headline,
                                        Map.of(
                                                "alert_key", alertKey,
                                                "headline", headline,
                                                "sender", sender,
                                                "severity", severity,
                                                "urgency", urgency,
                                                "certainty", certainty,
                                                "effective", effective,
                                                "location_uuid", location.uuid().toString(),
                                                "location_name", location.name()
                                        ),
                                        Set.of("alert_key")
                                );
                            }
                        }
                    }
                } catch (Exception e) {
                    LOG.error("Could not download environment data from Connect for location [{}].", location.uuid(), e);
                    continue;
                }
            }
        }

        return Optional.of(data);
    }

    public Optional<EnvironmentData> getEnvironmentData(UUID locationId) {
        if (!isEnabled) {
            return Optional.empty();
        }

        EnvironmentData data = environmentData.get(locationId);

        if (data == null) {
            return Optional.empty();
        } else {
            return Optional.of(data);
        }
    }

    public Optional<ZoneId> getTimezoneAtCoordinates(double longitude, double latitude) {
        return timeZoneEngine.query(latitude, longitude);
    }

    public static boolean alertIsCurrentlyRelevant(LocationEnvironmentAlertDetails a) {
        DateTime now = DateTime.now();

        // Message already expired.
        if (a.expires() != null && a.expires().isBefore(now)) {
            return false;
        }

        // Event itself already ended (when known).
        if (a.ends() != null && a.ends().isBefore(now)) {
            return false;
        }

        // Event starts further out than our display window.
        if (a.effective() != null && a.effective().isAfter(now.plusHours(ALERT_FUTURE_WINDOW_HOURS))) {
            return false;
        }

        return true;
    }

}
