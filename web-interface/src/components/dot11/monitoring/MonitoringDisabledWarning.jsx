import React from "react";

function MonitoringDisabledWarning(props) {

  const show = props.show;

  if (show) {
    return (
        <div className="fi-note fi-note-warn fi-mt-2">
          Monitoring for this network is currently disabled. Please remember to enable it once you've completed its
          configuration.
        </div>
    )
  }

  return null;

}

export default MonitoringDisabledWarning;