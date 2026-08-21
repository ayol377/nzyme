import React from "react";

export default function STUNDiscoveriesStatus({status}) {
  if (status === "COMPLETE") {
    return <i className="fa fa-circle fi-text-ok" title="Discovery Session Complete" />
  } else if (status === "ERROR") {
    return <i className="fa fa-circle fi-text-danger" title="Discovery Session Error" />
  } else {
    return <i className="fa fa-circle fi-text-warn" title="Discovery Session Incomplete" />

  }
}