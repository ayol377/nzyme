import React from "react";
import EventActionsService from "../../../../../../services/EventActionsService";
import {toast} from "react-toastify";
import TelegramActionForm from "./TelegramActionForm";

const eventActionsService = new EventActionsService();

export default function EditTelegramAction(props) {

  const action = props.action;
  const setComplete = props.setComplete;

  const onSubmit = function(name, description, botToken, chatId, messageThreadId) {
    eventActionsService.updateTelegramAction(action.id, name, description, botToken, chatId,
        messageThreadId, function () {
      toast.success("Telegram action updated.");
      setComplete(true);
    })
  }

  return <TelegramActionForm onSubmit={onSubmit} action={action} buttonText="Edit Action" />

}
