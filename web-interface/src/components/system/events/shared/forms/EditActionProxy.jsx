import React from "react";
import EditEmailAction from "./email/EditEmailAction";
import EditWebhookAction from "./webhook/EditWebhookAction";
import EditSyslogAction from "./syslog/EditSyslogAction";
import EditTelegramAction from "./telegram/EditTelegramAction";
import EditSentinelOneAction from "./sentinelone/EditSentinelOneAction";
import EditSentinelOneUamAction from "./sentinelone/EditSentinelOneUamAction";

function EditActionProxy(props) {

  const type = props.type;
  const setComplete = props.setComplete;
  const action = props.action;

  switch(type) {
    case "EMAIL":
      return <EditEmailAction action={action} setComplete={setComplete} />
    case "WEBHOOK":
      return <EditWebhookAction action={action} setComplete={setComplete} />
    case "SYSLOG":
      return <EditSyslogAction action={action} setComplete={setComplete} />
    case "TELEGRAM":
      return <EditTelegramAction action={action} setComplete={setComplete} />
    case "SENTINELONE":
      return <EditSentinelOneAction action={action} setComplete={setComplete} />
    case "SENTINELONE_UAM":
      return <EditSentinelOneUamAction action={action} setComplete={setComplete} />
    default:
      return <span>Form not implemented.</span>
  }

}

export default EditActionProxy;