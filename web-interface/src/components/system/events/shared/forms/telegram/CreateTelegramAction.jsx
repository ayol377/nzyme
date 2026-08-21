import React from "react";
import EventActionsService from "../../../../../../services/EventActionsService";
import {toast} from "react-toastify";
import TelegramActionForm from "./TelegramActionForm";

const eventActionsService = new EventActionsService();

export default function CreateTelegramAction(props) {

  const setComplete = props.setComplete;
  const organizationId = props.organizationId; // nullable

  const onSubmit = function(name, description, botToken, chatId, messageThreadId) {
    eventActionsService.createTelegramAction(organizationId, name, description, botToken, chatId,
        messageThreadId, function () {
      toast.success("Telegram action created.");
      setComplete(true);
    })
  }

  return <TelegramActionForm onSubmit={onSubmit} buttonText="Create Action" />

}
