import React from "react";

export default function AlertedHealthIndicatorIcon(props) {

  const iconClass = props.icon;
  const healthIndicatorLevel = props.healthIndicatorLevel;

  const icon = (additionalClass) => {
    return <i className={iconClass + " " + (additionalClass ? additionalClass : "")}/>
  }

  if (healthIndicatorLevel) {
    if (healthIndicatorLevel === "ORANGE") {
      return icon("fi-text-warn blink");
    }

    if (healthIndicatorLevel === "RED") {
      return icon("fi-text-danger blink");
    }
  }

  return icon();

}