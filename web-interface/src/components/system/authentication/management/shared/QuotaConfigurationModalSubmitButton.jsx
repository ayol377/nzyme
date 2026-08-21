import React from "react";

export default function QuotaConfigurationModalSubmitButton(props) {

  const onClick = props.onClick;
  const onFinishedClick = props.onFinishedClick;
  const disabled = props.disabled;
  const submitting = props.submitting;
  const submittedSuccessfully = props.submittedSuccessfully;

  if (submittedSuccessfully) {
    return (
      <button type="button"
              onClick={onFinishedClick}
              className="fi-btn fi-btn-ok fi-w-full">
        <i className="fa-regular fa-thumbs-up"></i>&nbsp;
        <span>Quota updated &#8211; close dialog</span>
      </button>
    )
  } else {
    return (
      <button type="button"
              className="fi-btn fi-btn-light"
              onClick={onClick}
              disabled={disabled}>
        {submitting
          ? <span><i className="fa-solid fa-circle-notch fa-spin"></i> &nbsp;Saving …</span>
          : 'Save quota'}
      </button>
    )
  }
}