import React from "react";

export default function TopologySummaryStrip({facts}) {

  const pending = <span className="fi-text-muted">&hellip;</span>;

  return (
    <div className="fi-row fi-mt-3">
      <div className="fi-col-12">
        <div className="fi-card">
          <div className="fi-card-body fi-py-2">
            <div className="fi-stat-strip">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <div className="fi-small fi-text-muted">{label}</div>
                  <div>{value === null ? pending : value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

}
