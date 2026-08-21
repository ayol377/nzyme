import React from "react";

export default function TelegramActionDetails(props) {

  const action = props.action;

  const config = action.configuration;

  return (
      <React.Fragment>
        <dl className="fi-mb-0">
          <dt>Chat ID</dt>
          <dd><span className="machine-data">{config.chat_id}</span></dd>
          <dt>Topic ID</dt>
          <dd>{config.message_thread_id != null
              ? <span className="machine-data">{config.message_thread_id}</span>
              : "None"}</dd>
          <dt>Bot Token</dt>
          <dd>{config.bot_token != null && config.bot_token !== ""
              ? <em>[configured / encrypted]</em> : "None"}</dd>
        </dl>
      </React.Fragment>
  )
}
