import React from "react";
import EventActionsService from "../../../../../../services/EventActionsService";
import {toast} from "react-toastify";
import SentinelOneUamActionForm from "./SentinelOneUamActionForm";

const eventActionsService = new EventActionsService();

export default function EditSentinelOneUamAction(props) {

  const action = props.action;
  const setComplete = props.setComplete;

  const onSubmit = function(name, description, ingestUrl, apiToken, scope) {
    eventActionsService.updateSentinelOneUamAction(action.id, name, description, ingestUrl, apiToken, scope, function () {
      toast.success("SentinelOne action updated.");
      setComplete(true);
    })
  }

  return <SentinelOneUamActionForm onSubmit={onSubmit} action={action} buttonText="Edit Action" />

}
