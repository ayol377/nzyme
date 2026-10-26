import React from "react";
import EventActionsService from "../../../../../../services/EventActionsService";
import {toast} from "react-toastify";
import SentinelOneActionForm from "./SentinelOneActionForm";

const eventActionsService = new EventActionsService();

export default function EditSentinelOneAction(props) {

  const action = props.action;
  const setComplete = props.setComplete;

  const onSubmit = function(name, description, ingestUrl, writeKey) {
    eventActionsService.updateSentinelOneAction(action.id, name, description, ingestUrl, writeKey, function () {
      toast.success("SentinelOne action updated.");
      setComplete(true);
    })
  }

  return <SentinelOneActionForm onSubmit={onSubmit} action={action} buttonText="Edit Action" />

}
