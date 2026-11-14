import React from "react";
import EventActionsService from "../../../../../../services/EventActionsService";
import {toast} from "react-toastify";
import SentinelOneUamActionForm from "./SentinelOneUamActionForm";

const eventActionsService = new EventActionsService();

export default function CreateSentinelOneUamAction(props) {

  const setComplete = props.setComplete;
  const organizationId = props.organizationId; // nullable

  const onSubmit = function(name, description, ingestUrl, apiToken, scope) {
    eventActionsService.createSentinelOneUamAction(organizationId, name, description, ingestUrl, apiToken, scope, function () {
      toast.success("SentinelOne action created.");
      setComplete(true);
    })
  }

  return <SentinelOneUamActionForm onSubmit={onSubmit} buttonText="Create Action" />

}
