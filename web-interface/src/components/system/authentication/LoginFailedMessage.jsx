import React from "react";

function LoginFailedMessage(props) {

  const show = props.show;
  const message = props.message;

  if (show) {
    return <div className="fi-note fi-note-warn">{message}</div>
  }

  return null;

}

export default LoginFailedMessage;