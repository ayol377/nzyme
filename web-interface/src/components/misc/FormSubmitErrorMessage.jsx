import React from "react";

function FormSubmitErrorMessage(props) {

  const message = props.message;

  if (!message) {
    return null;
  }

  return (
      <div className="fi-note fi-note-danger fi-mt-3 fi-mb-0">Error: {message}</div>
  )

}

export default FormSubmitErrorMessage;