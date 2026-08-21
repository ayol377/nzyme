import React, {useState} from "react";

export default function TelegramActionForm(props) {

  const buttonText = props.buttonText;
  const onSubmit = props.onSubmit;

  // For Edit/Update.
  const action = props.action;

  // Fields.
  const [name, setName] = useState(action && action.name ? action.name : "");
  const [description, setDescription] = useState(action && action.description ? action.description : "");
  const [chatId, setChatId] = useState(action && action.configuration.chat_id ? action.configuration.chat_id : "");
  const [messageThreadId, setMessageThreadId] = useState(
      action && action.configuration.message_thread_id ? action.configuration.message_thread_id : "");

  // Never pre-filled: the stored token is encrypted and is not returned.
  const [botToken, setBotToken] = useState("");

  const [submitText, setSubmitText] = useState(buttonText);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formReady = () => {
    return !isSubmitting
        && name && name !== ""
        && description && description !== ""
        && botToken && botToken.includes(":")
        && chatId && chatId !== ""
  }

  const submit = () => {
    setIsSubmitting(true);
    setSubmitText("Submitting ... Please Wait")

    onSubmit(name, description, botToken, chatId,
        messageThreadId === "" ? null : parseInt(messageThreadId, 10));
  }

  return (
    <form className="fi-mt-3">
      <div className="fi-mb-3">
        <label htmlFor="name" className="fi-label">Action Name</label>
        <input type="text"
               className="fi-input"
               id="name"
               value={name}
               onChange={(e) => setName(e.target.value)} />
        <div className="fi-help">
          A short description of this action to help others quickly identify it.
        </div>
      </div>

      <div className="fi-mb-3">
        <label htmlFor="description" className="fi-label">Description</label>
        <textarea className="fi-input" id="description" rows="3"
                  value={description} onChange={(e) => setDescription(e.target.value)} />
        <div className="fi-help">
          A short description of this action to help others understand what it does.
        </div>
      </div>

      <div className="fi-mb-3">
        <label htmlFor="bot_token" className="fi-label">Bot Token</label>
        <input type="password"
               className="fi-input"
               id="bot_token"
               autoComplete="off"
               placeholder="123456789:AAF..."
               value={botToken}
               onChange={(e) => setBotToken(e.target.value)} />
        <div className="fi-help">
          The token BotFather issued for your bot. It is encrypted before it is stored and is
          never shown again, so it must be entered each time this action is edited. Anyone
          holding this token can read and send every message the bot can see.
        </div>
      </div>

      <div className="fi-mb-3">
        <label htmlFor="chat_id" className="fi-label">Chat ID</label>
        <input type="text"
               className="fi-input"
               id="chat_id"
               placeholder="-1001234567890"
               value={chatId}
               onChange={(e) => setChatId(e.target.value)} />
        <div className="fi-help">
          The chat to post into. Group and supergroup IDs are negative; a direct chat with the
          bot is positive. Add the bot to the group first, or it cannot post.
        </div>
      </div>

      <div className="fi-mb-3">
        <label htmlFor="message_thread_id" className="fi-label">Topic ID <span className="fi-text-muted">(optional)</span></label>
        <input type="number"
               className="fi-input"
               id="message_thread_id"
               value={messageThreadId}
               onChange={(e) => setMessageThreadId(e.target.value)} />
        <div className="fi-help">
          Post into a specific topic of a forum-enabled supergroup. Leave empty to post into
          the main chat.
        </div>
      </div>

      <button className="fi-btn fi-btn-light" onClick={(e) => { e.preventDefault(); submit(); }}
              disabled={!formReady()}>
        {submitText}
      </button>
    </form>
  )

}
