import React from "react";

export default function SentinelOneActionDetails(props) {

  const action = props.action;

  const config = action.configuration;

  return (
      <React.Fragment>
        <dl className="fi-mb-0">
          <dt>Data Lake URL</dt>
          <dd><span className="machine-data">{config.ingest_url}</span></dd>
          <dt>Write Key</dt>
          <dd>{config.write_key != null && config.write_key !== ""
              ? <em>[configured / encrypted]</em> : "None"}</dd>
        </dl>
      </React.Fragment>
  )
}
