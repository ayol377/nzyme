import React from "react";
import CreateEmailAction from "../forms/email/CreateEmailAction";
import CreateWebhookAction from "./webhook/CreateWebhookAction";
import CreateSyslogAction from "./syslog/CreateSyslogAction";
import CreateTelegramAction from "./telegram/CreateTelegramAction";
import CreateSentinelOneAction from "./sentinelone/CreateSentinelOneAction";
import CreateSentinelOneUamAction from "./sentinelone/CreateSentinelOneUamAction";

function CreateActionProxy(props) {

  const organizationId = props.organizationId;
  const type = props.type;
  const setComplete = props.setComplete;

  if (!type) {
    return null;
  }

  switch (type) {
    case "email":
      return <CreateEmailAction setComplete={setComplete} organizationId={organizationId} />
    case "webhook":
      return <CreateWebhookAction setComplete={setComplete} organizationId={organizationId} />
    case "syslog":
      return <CreateSyslogAction setComplete={setComplete} organizationId={organizationId} />
    case "telegram":
      return <CreateTelegramAction setComplete={setComplete} organizationId={organizationId} />
    case "sentinelone":
      return <CreateSentinelOneAction setComplete={setComplete} organizationId={organizationId} />
    case "sentinelone-uam":
      return <CreateSentinelOneUamAction setComplete={setComplete} organizationId={organizationId} />
    default:
      return "TYPE NOT IMPLEMENTED."
  }

}

export default CreateActionProxy;