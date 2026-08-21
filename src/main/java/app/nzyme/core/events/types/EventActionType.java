package app.nzyme.core.events.types;

public enum EventActionType {

    EMAIL("Email"),
    WEBHOOK("Webhook"),
    SYSLOG("Syslog"),
    TELEGRAM("Telegram");

    private final String humanReadable;

    EventActionType(String humanReadable) {
        this.humanReadable = humanReadable;
    }

    public String getHumanReadable() {
        return humanReadable;
    }

}
