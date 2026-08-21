import React from "react";

export default function MonitorStatusIndicator({monitor}) {

  if (!monitor.enabled) {
    return <i className="fa-solid fa-circle fi-text-muted" title="Monitor is disabled."></i>
  } else {
    if (monitor.alerted) {
      return <i className="fa-solid fa-circle fi-text-danger blink" title="Monitor is currently alerted."></i>
    } else {
      return <i className="fa-solid fa-circle fi-text-ok" title="Monitor is not currently alerted."></i>
    }
  }

}