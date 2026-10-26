import React from "react";
import EventActionsService from "../../../../../../services/EventActionsService";
import {toast} from "react-toastify";
import SentinelOneActionForm from "./SentinelOneActionForm";

const eventActionsService = new EventActionsService();

export default function CreateSentinelOneAction(props) {

  const setComplete = props.setComplete;
  const organizationId = props.organizationId; // nullable

  const onSubmit = function(name, description, ingestUrl, writeKey) {
    eventActionsService.createSentinelOneAction(organizationId, name, description, ingestUrl, writeKey, function () {
      toast.success("SentinelOne action created.");
      setComplete(true);
    })
  }

  return <SentinelOneActionForm onSubmit={onSubmit} buttonText="Create Action" />

}
