import React from "react";

export default function DHCPTransactionSuccess(props) {

  const success = props.success;

  if (success == null) {
    return <span className="fi-text-muted">n/a</span>;
  }

  if (success) {
    return <span className="fi-text-ok">Success</span>;
  } else {
    return <span className="fi-text-danger">Failure</span>;
  }

}