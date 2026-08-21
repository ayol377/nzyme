import React from "react";
import CardTitleWithControls from "../shared/CardTitleWithControls";
import moment from "moment";

export default function Clock({ title, timezone, referenceTimezone, now }) {
  const m = moment(now).tz(timezone);
  const ref = moment(now).tz(referenceTimezone);

  const offsetMin = m.utcOffset() - ref.utcOffset();
  const offsetLabel = offsetMin === 0
    ? null
    : `${Math.abs(offsetMin / 60).toFixed(offsetMin % 60 === 0 ? 0 : 1)}h ${offsetMin > 0 ? "ahead" : "behind"}`;

  const showDate = m.format("YYYY-MM-DD") !== ref.format("YYYY-MM-DD");

  return (
    <div className="fi-col-6">
      <div className="fi-card fi-h-full">
        <div className="fi-card-body">
          <CardTitleWithControls title={title} slim={true} />
          <div className="fi-display fi-text-light" style={{ fontVariantNumeric: "tabular-nums" }}>
            {m.format("LTS")}
          </div>
          <div className="fi-text-muted fi-small fi-mt-1">
            {m.format("z")}
            {offsetLabel && <> · {offsetLabel}</>}
            {showDate && <> · {m.format("ddd, MMM D")}</>}
          </div>
        </div>
      </div>
    </div>
  );
}