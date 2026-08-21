import React from "react";

export default function STUNConnectionActiveIndicator({active, withText = false}) {
  if (active) {
    return (
      <>
        <i className="fa fa-circle fi-text-ok blink" title="Connection is Active" />
        {withText ? <span>&nbsp; Active</span> : null}
      </>
    )
  } else {
    return (
      <>
        <i className="fa fa-circle fi-text-muted" title="Connection is Inactive" />
        {withText ? <span>&nbsp; Inactive</span> : null}
      </>
    )
  }
}