import React from "react";

function MonitoredNetworkSingleAlertStatus(props) {

  const ssid = props.ssid;
  const parameter = props.parameter;

  // Optional.
  const disabledTitle = props.disabledTitle;

  if (ssid.is_enabled && ssid["enabled_" + parameter]) {
    if (ssid["status_" + parameter]) {
      return <i className="fa-solid fa-triangle-exclamation fi-text-danger" title="Active alerts." />
    } else {
      return <i className="fa-solid fa-thumbs-up fi-text-ok" title="No active alerts." />
    }
  } else {
    return <i className="fa-solid fa-triangle-exclamation fi-text-muted"
              title={disabledTitle ? disabledTitle : "Monitoring is disabled."} />
  }

}

export default MonitoredNetworkSingleAlertStatus;