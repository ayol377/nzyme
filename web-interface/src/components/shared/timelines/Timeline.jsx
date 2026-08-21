import React from "react";

import numeral from "numeral";
import TimelineEvent from "./TimelineEvent";
import Paginator from "../../misc/Paginator";

function buildStatusEvent(events, addressLastSeen) {
  if (!events || events.length === 0) {
    return null;
  }

  const latest = events[0];

  if (latest.event_type === 'GONE' && latest.event_details?.ongoing === true) {
    return null;
  }

  return {
    event_type: 'SYNTHETIC_ACTIVE',
    event_details: {since: addressLastSeen},
    timestamp: new Date().toISOString()
  };
}

export default function Timeline({events, addressLastSeen, page, setPage, perPage}) {

  if (events.total === 0) {
    const statusOnly = {
      event_type: 'SYNTHETIC_ACTIVE',
      event_details: {since: addressLastSeen},
      timestamp: new Date().toISOString()
    };
    return (
      <>
        <ul className="timeline-event-list timeline-event-list-single fi-mt-2">
          <TimelineEvent event={statusOnly} />
        </ul>

        <div className="fi-note fi-note-info fi-mt-3 fi-mb-0">No timeline events.</div>
      </>
    );

  }

  const statusEvent = buildStatusEvent(events.events, addressLastSeen);
  const displayEvents = statusEvent ? [statusEvent, ...events.events] : events.events;

  return (
    <>
      <div className="timeline-status-row">
        <span className="timeline-total">
          <strong>Total Events:</strong> {numeral(events.total).format('0,0')}
        </span>

        <span className="fi-float-end fi-text-muted">
          Events are calculated every 5 minutes. Event retention time
          is {numeral(events.retention_days).format('0,0')} days.
        </span>
      </div>

      <ul className="timeline-event-list fi-mb-4">
        {displayEvents.map((event, i) => (
          <TimelineEvent key={i} event={event} />
        ))}
      </ul>

      <Paginator page={page} setPage={setPage} perPage={perPage} itemCount={events.total} />
    </>
  )

}