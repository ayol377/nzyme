import React from "react";

export default function GenericConnectionStatus({status, style = "badge"}) {

  if (style === "badge") {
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
  } else if (style === "icon") {
    switch (status) {
      case "Active":
        return <span><i className="fa fa-circle fi-text-ok blink" /> Active</span>
      case "Inactive":
        return <span><i className="fa fa-circle fi-text-muted" /> Inactive</span>
      case "InactiveTimeout":
        return <span><i className="fa fa-circle fi-text-muted" /> TCP Timeout</span>
      default:
        return <span><i className="fa fa-circle fi-text-muted" /> Invalid</span>
    }
  }

}