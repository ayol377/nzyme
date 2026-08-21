import React from "react";

export default function GenericConnectionStatus(props) {

  const status = props.status;

  switch (status) {
    case "Active":
      return <span className="fi-badge fi-badge-ok">Active</span>
    case "Inactive":
      return <span className="fi-badge fi-badge-warn">Inactive</span>
    case "InactiveTimeout":
      return <span className="fi-badge fi-badge-warn">TCP Timeout</span>
    default:
      return <span className="fi-badge fi-badge-neutral">Invalid</span>
  }

}