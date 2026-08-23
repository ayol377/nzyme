package app.nzyme.core.environment;

import app.nzyme.plugin.RegistryKey;

import java.util.Optional;

public class EnvironmentRegistryKeys {

    /**
     * Where weather for a location comes from.
     *
     * `auto` asks Connect first and fills any location it did not answer for
     * from NOAA's aviation weather service. Connect carries severe weather
     * alerts, which have no global equivalent, so a US location keeps them
     * while everywhere else still gets a temperature and a wind reading
     * instead of an empty row.
     *
     * `connect` and `aviation_weather` force one source, for an operator who
     * wants no outbound calls to NOAA or no dependency on Connect.
     */
    public static final RegistryKey ENVIRONMENT_DATA_SOURCE = RegistryKey.create(
            "environment_data_source",
            Optional.empty(),
            Optional.of("auto"),
            false
    );

    public static final String SOURCE_AUTO = "auto";
    public static final String SOURCE_CONNECT = "connect";
    public static final String SOURCE_AVIATION_WEATHER = "aviation_weather";

}
