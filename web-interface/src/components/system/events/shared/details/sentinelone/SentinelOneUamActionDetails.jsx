import React from "react";

export default function SentinelOneUamActionDetails(props) {

  const action = props.action;

  const config = action.configuration;

  return (
      <React.Fragment>
        <dl className="fi-mb-0">
          <dt>Ingest URL</dt>
          <dd><span className="machine-data">{config.ingest_url}</span></dd>
          <dt>Scope</dt>
          <dd><span className="machine-data">{config.scope}</span></dd>
          <dt>API Token</dt>
          <dd>{config.api_token != null && config.api_token !== ""
              ? <em>[configured / encrypted]</em> : "None"}</dd>
        </dl>
      </React.Fragment>
  )
}
