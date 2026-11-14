package app.nzyme.core.events.types;

public enum EventActionType {

    EMAIL("Email"),
    WEBHOOK("Webhook"),
    SYSLOG("Syslog"),
    TELEGRAM("Telegram"),
    SENTINELONE("SentinelOne Data Lake"),
    SENTINELONE_UAM("SentinelOne Unified Alerts");

    private final String humanReadable;

    EventActionType(String humanReadable) {
        this.humanReadable = humanReadable;
    }

    public String getHumanReadable() {
        return humanReadable;
    }

}
